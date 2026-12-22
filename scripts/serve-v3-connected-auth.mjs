// Test runner only: canonical HTTPS browser traffic is tunneled to loopback.
// No application endpoint is intercepted or replaced. Nothing is installed.
import "./lib/test-private-env.mjs";
import { createServer as createHttpsServer } from "node:https";
import { createServer } from "node:http";
import { connect } from "node:net";
import { readFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import next from "next";
import { StatefulAuthProvider } from "./lib/stateful-auth-provider.ts";
import { installTestServerShutdown } from "./lib/local-test-server.ts";

if (process.env.GHUMNE_CONNECTED_AUTH_TEST !== "1")
  throw new Error("Test opt-in required");
const site = process.env.GHUMNE_TEST_SITE;
const tlsDirectory = process.env.GHUMNE_TEST_TLS_DIRECTORY;
if (
  !site ||
  !tlsDirectory ||
  realpathSync(site) !== realpathSync(process.cwd()) ||
  !/^test-results\/test-infrastructure-v3-connected-[a-f0-9-]{36}\/tls$/.test(
    tlsDirectory,
  )
)
  throw new Error("Invalid isolated connected site");
const model = new StatefulAuthProvider();
const sockets = new Set();
const track = (s) => {
  sockets.add(s);
  s.on("close", () => sockets.delete(s));
};
const broker = createServer(async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.writeHead(405).end();
      return;
    }
    let text = "";
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 524288) throw new Error();
    }
    const body = JSON.parse(text);
    if (req.url === "/provider") {
      try {
        const response = await model.handle(body);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      } catch {
        res.writeHead(599, { "x-inert-network-failure": "1" }).end();
      }
      return;
    }
    if (req.url !== "/control") {
      res.writeHead(404).end();
      return;
    }
    let value = {};
    switch (body.action) {
      case "reset":
        model.release();
        Object.assign(model, new StatefulAuthProvider());
        break;
      case "seed":
        value = model.seed(body.email, body.confirmed, body.padding);
        break;
      case "mail":
        value = model.mail(body.email, body.type);
        break;
      case "snapshot":
        value = model.snapshot();
        break;
      case "session":
        value = model.cookieSession(body.email, body.expired, body.deadRefresh);
        break;
      case "configure":
        model.configure(body.email, body.change);
        break;
      case "fault":
        model.setFault(body.operation, body.kind);
        break;
      case "hold":
        model.hold(body.operation);
        break;
      case "release":
        model.release();
        break;
      case "expire-otp":
        model.expireOtp(body.token);
        break;
      default:
        throw new Error();
    }
    res
      .writeHead(200, {
        "content-type": "application/json",
        "cache-control": "no-store",
      })
      .end(JSON.stringify(value));
  } catch {
    res.writeHead(400).end("Invalid isolated control");
  }
});
broker.on("connection", track);
await new Promise((resolve) => broker.listen(3133, "127.0.0.1", resolve));
const app = next({
  dev: false,
  dir: site,
  hostname: "ghumnenp.vercel.app",
  port: 443,
});
await app.prepare();
const handler = app.getRequestHandler();
const httpsServer = createHttpsServer(
  {
    key: await readFile(tlsDirectory + "/key.pem"),
    cert: await readFile(tlsDirectory + "/cert.pem"),
  },
  (req, res) => {
    if (req.headers.host !== "ghumnenp.vercel.app") {
      res.writeHead(421).end();
      return;
    }
    req.headers["x-forwarded-proto"] = "https";
    req.headers["x-forwarded-host"] = "ghumnenp.vercel.app";
    res.setHeader("X-Ghumne-Test-Loopback", "1");
    void handler(req, res);
  },
);
httpsServer.on("connection", track);
await new Promise((resolve) => httpsServer.listen(3134, "127.0.0.1", resolve));
const proxy = createServer((_req, res) => res.writeHead(403).end());
proxy.on("connect", (req, client, head) => {
  if (req.url !== "ghumnenp.vercel.app:443") {
    client.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    return;
  }
  const upstream = connect({ host: "127.0.0.1", port: 3134 }, () => {
    client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
    if (head.length) upstream.write(head);
    client.pipe(upstream);
    upstream.pipe(client);
  });
  track(upstream);
  client.on("error", () => upstream.destroy());
  upstream.on("error", () => client.destroy());
});
proxy.on("connection", track);
await new Promise((resolve) => proxy.listen(3132, "127.0.0.1", resolve));
// Readiness is local-only, carries no data, and cannot control the model.
const health = createServer((_req, res) => res.end("isolated-ready"));
health.on("connection", track);
await new Promise((resolve) => health.listen(3135, "127.0.0.1", resolve));
console.log("Isolated connected Auth test server ready (loopback only)");
installTestServerShutdown({
  servers: [broker, httpsServer, proxy, health],
  sockets,
  beforeStop: () => model.release(),
  closeApplication: () => app.close(),
});
