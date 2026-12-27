// Owned local regression server. Actual Next production handler, mocked gates.
import "./lib/test-private-env.mjs";
import { createServer, request } from "node:http";
import { connect } from "node:net";
import { realpathSync } from "node:fs";
import next from "next";
import { ownDevelopmentWatchers } from "./lib/owned-development-watchers.mjs";
import { installTestServerShutdown } from "./lib/local-test-server.ts";
import {
  localHttpTarget,
  ownedHttpConnectAuthority,
} from "./lib/loopback-proxy-policy.ts";
if (process.env.GHUMNE_OFFLINE_AUTH_TEST !== "1" || !process.send)
  throw new Error("Owned offline server required");
const site = process.env.GHUMNE_TEST_SITE;
if (
  process.env.GHUMNE_DEPLOYMENT_VERIFICATION !== "1" ||
  !site ||
  realpathSync(site) !== realpathSync(process.cwd())
)
  throw new Error("Exact deployment-test checkout required");
const strict = process.env.GHUMNE_STRICT_LOOPBACK === "1";
const owner = {
  id: process.env.GHUMNE_TEST_SERVER_ID,
  pid: process.pid,
  source: realpathSync(site),
};
if (
  strict &&
  (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(owner.id ?? "") ||
    !process.connected ||
    process.env.GHUMNE_TEST_EXPECTED_APP_ROOT !== owner.source)
)
  throw new Error("Verified owned HTTP source and IPC run required");
let acceptingTunnels = strict;
process.prependListener("message", (message) => {
  if (message?.type === "stop" && message.id === owner.id)
    acceptingTunnels = false;
});
process.once("disconnect", () => {
  acceptingTunnels = false;
});
const development = process.env.GHUMNE_V3_DEVELOPMENT === "1";
const closeWatchers = development ? ownDevelopmentWatchers() : undefined;
if (development && process.env.NODE_ENV !== "development")
  throw new Error("Explicit offline development environment required");
const app = next({
  dev: development,
  ...(development ? { webpack: true } : {}),
  dir: site,
  hostname: "localhost",
  port: 3126,
});
await app.prepare();
const handle = app.getRequestHandler();
const sockets = new Set();
const server = createServer((req, res) => {
  if (strict) res.setHeader("x-ghumne-test-owned-http", "1");
  void handle(req, res);
});
server.on("connection", (socket) => {
  sockets.add(socket);
  socket.on("close", () => sockets.delete(socket));
});
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(3126, "127.0.0.1", resolve);
});
const servers = [server];
function ownedHttpReady() {
  const address = server.address();
  try {
    return (
      acceptingTunnels &&
      process.connected &&
      process.pid === owner.pid &&
      process.env.GHUMNE_TEST_SERVER_ID === owner.id &&
      server.listening &&
      address?.address === "127.0.0.1" &&
      address.port === 3126 &&
      realpathSync(site) === owner.source
    );
  } catch {
    return false;
  }
}
if (strict) {
  const proxy = createServer((req, res) => {
    const target = localHttpTarget(req.url);
    if (!target || !ownedHttpReady()) {
      res.writeHead(403).end();
      return;
    }
    const upstream = request(
      {
        host: "127.0.0.1",
        port: 3126,
        method: req.method,
        path: target.path,
        headers: { ...req.headers, host: target.host },
      },
      (response) => {
        res.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(res);
      },
    );
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
  });
  proxy.on("connect", (req, client, head) => {
    client.on("error", () => client.destroy());
    if (
      !ownedHttpConnectAuthority(req.url) ||
      !ownedHttpReady() ||
      client.remoteAddress !== "127.0.0.1"
    ) {
      client.end(
        "HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
      );
      return;
    }
    // Both listeners belong to this IPC-owned process. Never resolve or
    // connect to req.url: the only upstream is the owned numeric endpoint.
    const upstream = connect({ host: "127.0.0.1", port: 3126 }, () => {
      if (!ownedHttpReady()) {
        upstream.destroy();
        client.destroy();
        return;
      }
      client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      if (head.length) upstream.write(head);
      client.pipe(upstream);
      upstream.pipe(client);
    });
    sockets.add(upstream);
    upstream.on("close", () => sockets.delete(upstream));
    client.on("close", () => upstream.destroy());
    upstream.on("error", () => client.destroy());
  });
  proxy.on("connection", (socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
  });
  await new Promise((resolve) => proxy.listen(3127, "127.0.0.1", resolve));
  servers.push(proxy);
}
installTestServerShutdown({
  servers,
  sockets,
  beforeStop: () => {
    acceptingTunnels = false;
  },
  closeApplication: async () => {
    await app.close();
    if (closeWatchers)
      console.log(
        JSON.stringify({
          stage: "v3-owned-watchers-closed",
          ...(await closeWatchers()),
        }),
      );
  },
});
