// Test-process containment only. Never imported by application runtime.
import net from "node:net";
import tls from "node:tls";
import dns from "node:dns";
import dgram from "node:dgram";
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { testPorts } from "./loopback-proxy-policy.ts";

if (process.env.GHUMNE_OFFLINE_VERIFICATION !== "1")
  throw Error("Explicit offline verification opt-in required");
const local = (host) => ["localhost", "127.0.0.1", "::1"].includes(host);
const configuredPorts = (process.env.GHUMNE_OFFLINE_PORTS ?? "")
  .split(",")
  .filter(Boolean)
  .map(Number);
if (
  configuredPorts.some((p) => !testPorts.includes(p)) ||
  new Set(configuredPorts).size !== configuredPorts.length
)
  throw Error("Invalid isolated port allowlist");
const permittedPorts = new Set(configuredPorts);
// Existing lifecycle unit tests allocate exact ports before handing them to
// an owned IPC child. Register only these locally allocated test listeners;
// never admit an arbitrary destination port or a private-network address.
if (
  process.env.NODE_ENV === "test" &&
  process.env.GHUMNE_OFFLINE_CHILD_GUARD === "1"
) {
  const listen = net.Server.prototype.listen;
  net.Server.prototype.listen = function (...args) {
    this.once("listening", () => {
      const address = this.address();
      if (
        address &&
        typeof address === "object" &&
        ["127.0.0.1", "::1"].includes(address.address)
      )
        permittedPorts.add(address.port);
    });
    return listen.apply(this, args);
  };
}
const blocked = () => {
  throw Error("Offline verification blocked external I/O");
};
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const tuple = Array.isArray(args[0]) ? args[0] : args;
  const options =
    typeof tuple[0] === "object"
      ? tuple[0]
      : { port: tuple[0], host: tuple[1] };
  if (options?.path && String(options.path).startsWith("\\\\.\\pipe\\"))
    return connect.apply(this, args);
  if (
    options?.path ||
    !local(options?.host ?? "localhost") ||
    !permittedPorts.has(Number(options?.port))
  )
    return blocked();
  return connect.apply(this, args);
};
const secureConnect = tls.connect;
tls.connect = function (...args) {
  const options = typeof args[0] === "object" ? args[0] : { host: args[1] };
  if (options?.socket) {
    // Playwright wraps its already-connected local CONNECT-proxy socket in
    // TLS. Validate that physical peer rather than authorizing a new host.
    if (
      !local(options.socket.remoteAddress) ||
      !permittedPorts.has(Number(options.socket.remotePort))
    )
      return blocked();
    return secureConnect.apply(this, args);
  }
  if (
    !local(options?.host ?? "localhost") ||
    !permittedPorts.has(Number(options?.port))
  )
    return blocked();
  return secureConnect.apply(this, args);
};
const lookup = dns.lookup;
dns.lookup = (host, ...args) =>
  local(host) ? lookup(host, ...args) : blocked();
const lookupAsync = dns.promises.lookup;
dns.promises.lookup = (host, ...args) =>
  local(host)
    ? lookupAsync(host, ...args)
    : Promise.reject(Error("DNS blocked"));
for (const name of Object.keys(dns))
  if (name.startsWith("resolve")) dns[name] = blocked;
for (const name of Object.keys(dns.promises))
  if (name.startsWith("resolve")) dns.promises[name] = blocked;
dgram.createSocket = blocked;

// Unit tests start Node subprocesses, sometimes replacing the entire env.
// Enforce containment independently of their caller-supplied environment.
if (process.env.GHUMNE_OFFLINE_CHILD_GUARD === "1") {
  const ownUrl = import.meta.url;
  const original = Object.fromEntries(
    ["spawn", "spawnSync", "execFile", "execFileSync", "fork"].map((key) => [
      key,
      cp[key],
    ]),
  );
  const optionsFor = (options) => {
    if (options?.shell) return blocked();
    const env = { ...(options?.env ?? process.env) };
    const preload = `--import=${ownUrl}`;
    env.NODE_OPTIONS = [env.NODE_OPTIONS ?? "", preload].join(" ").trim();
    env.GHUMNE_OFFLINE_VERIFICATION = "1";
    env.GHUMNE_OFFLINE_CHILD_GUARD = "1";
    env.GHUMNE_OFFLINE_PORTS = process.env.GHUMNE_OFFLINE_PORTS ?? "";
    return { ...options, env, shell: false, windowsHide: true };
  };
  for (const key of ["spawn", "spawnSync", "execFile", "execFileSync"])
    cp[key] = function (command, args, options, callback) {
      if (path.resolve(command) !== path.resolve(process.execPath))
        return blocked();
      if (!Array.isArray(args)) return blocked();
      // The offline plan is the sole approved command of this dual-use driver.
      const driver = args.find((arg) =>
        String(arg).endsWith("ghumne-auth-api.mjs"),
      );
      if (driver && args[args.indexOf(driver) + 1] !== "plan") return blocked();
      return original[key].call(
        this,
        command,
        args,
        optionsFor(options),
        callback,
      );
    };
  cp.fork = function (modulePath, args, options) {
    return original.fork.call(this, modulePath, args, optionsFor(options));
  };
  // Vite probes Windows mapped drives with async `exec("net use")` and
  // already handles a callback error. Deny without spawning, preserving that
  // asynchronous API contract instead of throwing during config loading.
  cp.exec = function (_command, options, callback) {
    const done = typeof options === "function" ? options : callback;
    if (typeof done !== "function") return blocked();
    queueMicrotask(() =>
      done(Error("Offline verification blocked shell"), "", ""),
    );
    return new cp.ChildProcess();
  };
  cp.execSync = blocked;
}
// Keep native fetch: tests may replace it with inert responses. Every native
// socket/DNS operation is still denied before nonloopback connection creation.
syncBuiltinESMExports();
export const containmentPreload = fileURLToPath(import.meta.url);
