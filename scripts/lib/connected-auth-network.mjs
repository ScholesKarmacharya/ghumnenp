// TEST ONLY preload. Never imported by application code or deployed.
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import dns from "node:dns";
import dgram from "node:dgram";
import { syncBuiltinESMExports } from "node:module";

if (process.env.GHUMNE_CONNECTED_AUTH_TEST !== "1")
  throw new Error("Connected test opt-in required");
const providerOrigin = "https://enyfguwoqhcprqeuhain.supabase.co";
const nativeFetch = globalThis.fetch;
const blocked = () => {
  throw new Error("Connected test blocked nonloopback network");
};
const local = (host) => ["127.0.0.1", "::1", "localhost"].includes(host);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  // net.createConnection passes Node's normalized [options, callback] tuple.
  const normalized = Array.isArray(args[0]) ? args[0] : args;
  const o =
    typeof normalized[0] === "object"
      ? normalized[0]
      : { port: normalized[0], host: normalized[1] };
  if (o?.path && String(o.path).startsWith("\\\\.\\pipe\\"))
    return connect.apply(this, args);
  if (!local(o?.host ?? "localhost")) return blocked();
  return connect.apply(this, args);
};
const tlsConnect = tls.connect;
tls.connect = function (...args) {
  const o = typeof args[0] === "object" ? args[0] : { host: args[1] };
  if (!local(o?.host ?? "localhost")) return blocked();
  return tlsConnect.apply(this, args);
};
for (const networkModule of [http, https]) {
  for (const method of ["request", "get"]) {
    const original = networkModule[method];
    networkModule[method] = function (...args) {
      const target = args[0];
      const host =
        typeof target === "string" || target instanceof URL
          ? new URL(target).hostname
          : (target?.hostname ?? target?.host ?? "localhost");
      if (!local(host)) return blocked();
      return original.apply(this, args);
    };
  }
}
const lookup = dns.lookup;
dns.lookup = (host, ...args) =>
  local(host) ? lookup(host, ...args) : blocked();
const promiseLookup = dns.promises.lookup;
dns.promises.lookup = (host, ...args) =>
  local(host)
    ? promiseLookup(host, ...args)
    : Promise.reject(new Error("DNS blocked"));
for (const name of Object.keys(dns))
  if (name.startsWith("resolve")) dns[name] = blocked;
for (const name of Object.keys(dns.promises))
  if (name.startsWith("resolve")) dns.promises[name] = blocked;
dgram.createSocket = blocked;
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.origin === providerOrigin) {
    const response = await nativeFetch("http://127.0.0.1:3133/provider", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: request.signal,
      body: JSON.stringify({
        method: request.method,
        path: url.pathname + url.search,
        headers: Object.fromEntries(request.headers),
        body: ["GET", "HEAD"].includes(request.method)
          ? undefined
          : await request.text(),
      }),
    });
    if (response.headers.get("x-inert-network-failure"))
      throw new Error("Isolated provider response uncertain");
    return response;
  }
  if (!local(url.hostname)) return blocked();
  return nativeFetch(request);
};
syncBuiltinESMExports();
