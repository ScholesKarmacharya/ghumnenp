// TEST ONLY: directly owned child + IPC, no shell, taskkill, process discovery or reuse.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createServer, type Server, type Socket } from "node:net";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
type Options = {
  script: string;
  env: Record<string, string | undefined>;
  ports: number[];
  receipt: string;
  preload?: string;
  cwd?: string;
  startupMs?: number;
  shutdownMs?: number;
};
type Message = { type?: unknown; id?: unknown; ok?: unknown; ports?: unknown };
const pause = <T>(promise: Promise<T>, ms: number, message: string) => {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
};
export async function assertPortsFree(ports: readonly number[]) {
  for (const port of ports)
    for (const host of ["127.0.0.1", "::1"]) {
      await new Promise<void>((resolve, reject) => {
        const probe = createServer();
        probe.once("error", (error: NodeJS.ErrnoException) => {
          if (error.code === "EAFNOSUPPORT" || error.code === "EADDRNOTAVAIL")
            resolve();
          else reject(new Error(`Local test port ${port} is unavailable`));
        });
        probe.listen({ host, port, exclusive: true }, () =>
          probe.close((error) => (error ? reject(error) : resolve())),
        );
      });
    }
}
export async function startLocalTestServer(options: Options) {
  await assertPortsFree(options.ports);
  const id = randomUUID();
  mkdirSync(dirname(options.receipt), { recursive: true });
  const record = (value: object) =>
    appendFileSync(options.receipt, JSON.stringify({ id, ...value }) + "\n");
  const child = spawn(process.execPath, [options.script], {
    cwd: options.cwd,
    shell: false,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe", "ipc"],
    env: {
      NODE_ENV: "test",
      ...options.env,
      GHUMNE_TEST_SERVER_ID: id,
      ...(options.preload
        ? { NODE_OPTIONS: "--import=" + options.preload }
        : {}),
    },
  });
  // Preserve diagnostics without PowerShell treating native stderr warnings as
  // command failures. Actual child/Playwright exit codes remain authoritative.
  child.stdout?.on("data", (chunk) => process.stdout.write(chunk));
  child.stderr?.on("data", (chunk) => process.stdout.write(chunk));
  const messages: Message[] = [];
  child.on("message", (message) => {
    if (message && typeof message === "object")
      messages.push(message as Message);
  });
  const exited = new Promise<{
    code: number | null;
    signal: NodeJS.Signals | null;
  }>((resolve) =>
    child.once("close", (code, signal) => resolve({ code, signal })),
  );
  const ready = new Promise<void>((resolve, reject) => {
    child.once("error", () =>
      reject(new Error("Local test server could not start")),
    );
    child.once("close", () =>
      reject(new Error("Local test server exited before readiness")),
    );
    child.on("message", (value) => {
      const m = value as Message;
      if (
        m?.type === "ready" &&
        m.id === id &&
        JSON.stringify(m.ports) === JSON.stringify(options.ports)
      )
        resolve();
    });
  });
  try {
    await pause(
      ready,
      options.startupMs ?? 120000,
      "Local test server startup timed out",
    );
  } catch (error) {
    child.kill();
    await pause(exited, 5000, "Failed to reap owned startup process");
    record({ stage: "startup", ok: false });
    throw error;
  }
  record({ stage: "ready", pid: child.pid, ports: options.ports });
  let stopping = false;
  return async () => {
    if (stopping) throw new Error("Local test server teardown called twice");
    stopping = true;
    try {
      if (!child.connected)
        throw new Error("Local test server IPC closed before cleanup");
      child.send({ type: "stop", id });
      const result = await pause(
        exited,
        options.shutdownMs ?? 15000,
        "Local test server cleanup timed out",
      );
      const ack = messages.find((m) => m.type === "stopped" && m.id === id);
      if (result.code !== 0 || result.signal || ack?.ok !== true)
        throw new Error("Local test server cleanup or exit failed");
      await assertPortsFree(options.ports);
      record({
        stage: "stopped",
        ok: true,
        ...result,
        acknowledged: true,
        portsReleased: true,
      });
    } catch (error) {
      child.kill();
      await pause(exited, 5000, "Failed to reap owned cleanup process");
      record({ stage: "stopped", ok: false });
      throw error;
    }
  };
}

// Child side. All resources close before acknowledgement. A timeout/failure is
// explicitly nonzero; there is no success timer or unconditional exit(0).
export function installTestServerShutdown({
  servers,
  sockets,
  closeApplication,
  beforeStop = () => {},
}: {
  servers: Server[];
  sockets: Set<Socket>;
  closeApplication: () => Promise<void>;
  beforeStop?: () => void;
}) {
  const id = process.env.GHUMNE_TEST_SERVER_ID;
  if (!id || !process.send)
    throw new Error("An owned test server IPC channel is required");
  let stopping = false;
  async function stop(disconnected = false) {
    if (stopping) return;
    stopping = true;
    let ok = false;
    try {
      beforeStop();
      await pause(
        (async () => {
          const closed = servers.map(
            (server) =>
              new Promise<void>((resolve, reject) => {
                if (!server.listening) {
                  resolve();
                  return;
                }
                server.close((error) => (error ? reject(error) : resolve()));
              }),
          );
          const closedSockets = [...sockets].map(
            (socket) =>
              new Promise<void>((resolve) => {
                socket.once("close", () => resolve());
                socket.destroy();
              }),
          );
          await Promise.all(closed);
          await Promise.all(closedSockets);
          await closeApplication();
          if (servers.some((s) => s.listening) || sockets.size)
            throw new Error("Server resources remain open");
        })(),
        10000,
        "Server cleanup deadline exceeded",
      );
      ok = !disconnected;
    } catch {
      /* Only the fixed cleanup result is reported. */
    }
    process.exitCode = ok ? 0 : 1;
    if (process.connected && process.send) {
      await new Promise<void>((resolve) =>
        process.send!({ type: "stopped", id, ok }, () => resolve()),
      );
      process.disconnect();
    }
    // Failure may leave application handles alive; never report it as success.
    if (!ok) process.exit(1);
  }
  process.on("message", (value) => {
    const m = value as Message;
    if (m?.type === "stop" && m.id === id) void stop();
  });
  process.on("disconnect", () => {
    if (!stopping) void stop(true);
  });
  process.send({
    type: "ready",
    id,
    ports: servers.map((s) => {
      const address = s.address();
      if (!address || typeof address === "string")
        throw new Error("Missing test port");
      return address.port;
    }),
  });
}
