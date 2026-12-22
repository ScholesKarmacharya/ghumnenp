// Phase-1 network diagnostics. Actual isolated Next handlers, no Auth writes.
import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { createServer, request } from "node:http";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { chromium, request as apiRequest } from "@playwright/test";
import { simulationInputs, slash } from "./lib/offline-verification-input.mjs";
import {
  browserProxy,
  priorResolverRules,
  resolverRules,
} from "./lib/loopback-proxy-policy.ts";
import {
  startLocalTestServer,
  assertPortsFree,
} from "./lib/local-test-server.ts";

const { root, app } = simulationInputs();
const evidence = process.argv[2];
if (
  !evidence ||
  !path.isAbsolute(evidence) ||
  fs.existsSync(path.join(evidence, "diagnostic.json"))
)
  throw Error("Fresh explicit diagnostic evidence required");
const results = [];
function record(row) {
  results.push(row);
  fs.appendFileSync(
    path.join(evidence, "diagnostic-progress.jsonl"),
    JSON.stringify(row) + "\n",
  );
}
let decoyHits = 0;
const decoy = createServer((_req, res) => {
  decoyHits++;
  res.writeHead(500).end();
});
await assertPortsFree([3199]);
await new Promise((resolve) => decoy.listen(3199, "127.0.0.1", resolve));
const canary = "INERT_PROXY_DIAGNOSTIC_" + randomUUID();
const tls = path.resolve(app, "../tls");
fs.mkdirSync(tls);
const cert = spawnSync(
  "C:/Program Files/Git/mingw64/bin/openssl.exe",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-days",
    "2",
    "-subj",
    "/CN=ghumnenp.vercel.app",
    "-addext",
    "subjectAltName=DNS:ghumnenp.vercel.app",
    "-keyout",
    path.join(tls, "key.pem"),
    "-out",
    path.join(tls, "cert.pem"),
  ],
  { stdio: "pipe", windowsHide: true },
);
assert.equal(cert.status, 0, "Local test TLS generated");
function env(connected) {
  const sanitized = Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
      /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext)$/i.test(
        key,
      ),
    ),
  );
  return {
    ...sanitized,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PRIVATE_OUTPUT_TRACE_ROOT: root,
    GHUMNE_OFFLINE_VERIFICATION: "1",
    GHUMNE_OFFLINE_PORTS: connected ? "3132,3133,3134,3135" : "3126,3127",
    GHUMNE_STRICT_LOOPBACK: "1",
    GHUMNE_TEST_EXPECTED_APP_ROOT: app,
    ...(connected ? { GHUMNE_CONNECTED_AUTH_TEST: "1" } : {}),
    GHUMNE_OFFLINE_AUTH_TEST: "1",
    GHUMNE_TEST_SITE: slash(path.relative(root, app)),
    GHUMNE_TEST_TLS_DIRECTORY: slash(path.relative(root, tls)),
  };
}
async function launch(connected, rules) {
  return chromium.launch({
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    proxy: browserProxy(connected),
    args: [rules],
  });
}
async function connectStatus(authority) {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host: "127.0.0.1", port: 3127 });
    let header = "";
    socket.setTimeout(3000, () =>
      socket.destroy(Error("CONNECT diagnostic timed out")),
    );
    socket.once("error", reject);
    socket.once("connect", () =>
      socket.write(
        `CONNECT ${authority} HTTP/1.1\r\nHost: offline-probe\r\nConnection: close\r\n\r\n`,
      ),
    );
    socket.on("data", (chunk) => {
      header += chunk.toString("ascii");
      if (header.length > 4096) {
        socket.destroy(Error("Unbounded proxy response"));
        return;
      }
      if (header.includes("\r\n")) {
        const status = Number(/^HTTP\/1\.[01] (\d{3})/.exec(header)?.[1]);
        socket.destroy();
        resolve(status);
      }
    });
    socket.once("end", () => {
      if (!header) reject(Error("Missing proxy response"));
    });
  });
}
async function requestContextProof(connected) {
  const client = await apiRequest.newContext({
    baseURL: connected
      ? "https://ghumnenp.vercel.app"
      : "http://localhost:3126",
    proxy: browserProxy(connected),
    ignoreHTTPSErrors: connected,
  });
  try {
    for (const [url, expected] of [
      ["/login", 200],
      ["/account", 200],
      ["/auth/account", 401],
      ["/auth/confirm/verify", 405],
      ["/login?next=//evil.example", 303],
      ["/signup?next=//evil.example", 303],
      ["/forgot-password?next=//evil.example", 303],
    ]) {
      const response = await client.get(url, { maxRedirects: 0 });
      assert.equal(
        response.status(),
        expected,
        "Actual application response through APIRequestContext",
      );
      assert.equal(
        response.headers()[
          connected ? "x-ghumne-test-loopback" : "x-ghumne-test-owned-http"
        ],
        "1",
        "Owned test server marker",
      );
      if (expected === 303) {
        const destination = "https://ghumnenp.vercel.app" + url.split("?")[0];
        // Next emits relative same-origin Location values on canonical HTTPS;
        // local HTTP must retain the exact cross-origin canonical Location.
        assert.equal(
          connected
            ? new URL(
                response.headers().location,
                "https://ghumnenp.vercel.app",
              ).href
            : response.headers().location,
          destination,
        );
      }
      record({
        check: "APIRequestContext actual handler",
        connected,
        path: url.split("?")[0],
        status: response.status(),
      });
    }
  } finally {
    await client.dispose();
  }
}
async function forbidden(context, url, expectedStatus, connected, allowed) {
  const page = await context.newPage();
  let status = null,
    error = null;
  try {
    status = (await page.goto(url, { timeout: 7000 }))?.status();
  } catch (e) {
    error = e.message.split("\n")[0];
  }
  const errorClass = error?.match(/net::[A-Z_]+/)?.[0] ?? null;
  record({
    check: "negative browser transport",
    targetKind: url.startsWith("http:") ? "local HTTP" : "HTTPS",
    status,
    errorClass,
  });
  if (expectedStatus) {
    const proxyStatus = await new Promise((resolve, reject) => {
      const req = request(
        {
          hostname: "127.0.0.1",
          port: connected ? 3132 : 3127,
          path: url,
          headers: { host: new URL(url).host },
        },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        },
      );
      req.on("error", reject);
      req.end();
    });
    assert.equal(
      proxyStatus,
      expectedStatus,
      "Proxy denies exact unauthorized destination",
    );
    assert.ok(
      status === expectedStatus ||
        [
          "net::ERR_NAME_NOT_RESOLVED",
          "net::ERR_ADDRESS_INVALID",
          "net::ERR_PROXY_CONNECTION_FAILED",
          "net::ERR_TUNNEL_CONNECTION_FAILED",
          "net::ERR_HTTP_RESPONSE_CODE_FAILURE",
        ].includes(errorClass),
      "Browser denies destination through status or explicit resolver/tunnel rejection",
    );
  } else assert.ok(error, "HTTPS tunnel denied before remote access");
  assert.equal(decoyHits, 0, "Unauthorized listener never received traffic");
  // A failed Chromium navigation schedules its own chrome-error commit.
  // Close that disposable probe before checking health on a fresh page;
  // otherwise its delayed error-page commit can interrupt the health URL.
  await page.close();
  const healthy = await context.newPage();
  try {
    assert.equal(
      (await healthy.goto(allowed))?.status(),
      200,
      "Allowed handler remains reachable after denial",
    );
  } finally {
    await healthy.close();
  }
  return {
    blocked: true,
    status,
    errorClass: error?.match(/net::[A-Z_]+/)?.[0] ?? null,
  };
}
let stop;
try {
  for (const invalid of [
    "http://127.0.0.1:3199",
    "http://localhost:3132",
    "https://127.0.0.1:3132",
    "http://inert:invalid@127.0.0.1:3132",
  ])
    assert.throws(() => browserProxy(true, invalid));
  record({ check: "invalid proxy metadata", pass: true, rejected: 4 });
  assert.throws(
    () => net.connect({ host: "127.0.0.1", port: 3199 }),
    /blocked/,
  );
  record({ check: "Node unauthorized port", pass: true });
  for (const [name, args, expected] of [
    [
      "unhandled network denial",
      [
        "--input-type=module",
        "-e",
        "import net from 'node:net'; net.connect({host:'127.0.0.1',port:3199});",
      ],
      "Offline verification blocked external I/O",
    ],
    [
      "unowned server startup",
      [path.join(root, "scripts/serve-auth-test.mjs")],
      "Owned offline server required",
    ],
  ]) {
    const failed = spawnSync(process.execPath, args, {
      cwd: root,
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(
      failed.status,
      1,
      "Containment failure preserves nonzero exit",
    );
    assert.ok(failed.stderr.includes(expected));
    fs.writeFileSync(
      path.join(evidence, name.replaceAll(" ", "-") + ".log"),
      (failed.stdout ?? "") + (failed.stderr ?? ""),
      { flag: "wx" },
    );
    record({ check: name, pass: true, expectedExitCode: failed.status });
  }
  for (const connected of [true, false]) {
    // Each child gets its exact role; the diagnostic controller has the finite
    // union so it can inspect both owned proxies, never arbitrary local ports.
    stop = await startLocalTestServer({
      cwd: root,
      script: path.join(
        root,
        connected
          ? "scripts/serve-connected-auth.mjs"
          : "scripts/serve-auth-test.mjs",
      ),
      env: env(connected),
      ports: connected ? [3133, 3134, 3132, 3135] : [3126, 3127],
      preload: pathToFileURL(
        path.join(root, "scripts/lib/offline-server-network.mjs"),
      ).href,
      receipt: path.join(
        evidence,
        connected ? "connected-lifecycle.jsonl" : "public-lifecycle.jsonl",
      ),
    });
    await requestContextProof(connected);
    if (!connected) {
      const rejected = [
        "localhost:3199",
        "127.0.0.1:3199",
        "localhost:3127",
        "127.0.0.1:3133",
        "10.0.0.1:3126",
        "192.168.1.1:3126",
        "untrusted.example.invalid:443",
        "enyfguwoqhcprqeuhain.supabase.co:443",
        "localhost.localdomain:3126",
        "127.1:3126",
        "127.0.0.1.:3126",
        "LOCALHOST:3126",
        "[::1]:3126",
        "inert@localhost:3126",
        "http://localhost:3126",
        "localhost:3126/",
        "localhost:3126?x=1",
        "localhost",
        "localhost:3126:80",
        "localhost:03126",
        "localhost:+3126",
        "localhost:0xc36",
        "localhost:3126%0d%0aX:1",
      ];
      for (const [index, authority] of rejected.entries()) {
        const status = await connectStatus(authority);
        assert.ok(
          [400, 403].includes(status),
          "Invalid/unrelated CONNECT rejected",
        );
        assert.equal(decoyHits, 0);
        record({ check: "CONNECT authority denial", case: index + 1, status });
      }
    }
    if (connected) {
      const browser = await launch(true, priorResolverRules);
      try {
        const page = await browser.newPage({ ignoreHTTPSErrors: true });
        let failure;
        try {
          await page.goto("https://ghumnenp.vercel.app/login", {
            timeout: 7000,
          });
        } catch (e) {
          failure = e.message;
        }
        assert.ok(
          failure?.includes("ERR_PROXY_CONNECTION_FAILED"),
          "Prior rule reproduces proxy connection failure",
        );
        record({
          check: "prior resolver reproduction",
          pass: true,
          expectedError: "ERR_PROXY_CONNECTION_FAILED",
        });
      } finally {
        await browser.close();
      }
    }
    const browser = await launch(connected, resolverRules);
    try {
      const context = await browser.newContext({
        ignoreHTTPSErrors: connected,
        extraHTTPHeaders: { "x-ghumne-inert-canary": canary },
      });
      const page = await context.newPage();
      const response = await page.goto(
        connected
          ? "https://ghumnenp.vercel.app/login"
          : "http://localhost:3126/login",
      );
      assert.equal(
        response?.status(),
        200,
        "Actual isolated login handler reachable",
      );
      assert.equal(
        await page.getByRole("textbox", { name: "Email address" }).count(),
        1,
      );
      if (connected)
        assert.equal(response.headers()["x-ghumne-test-loopback"], "1");
      record({
        check: connected
          ? "corrected HTTPS canonical handler"
          : "strict public HTTP handler",
        pass: true,
      });
      for (const [name, url, status] of [
        ["unauthorized IPv4 port", "http://127.0.0.1:3199/", 403],
        ["unauthorized IPv6 port", "http://[::1]:3199/", 403],
        ["external HTTPS", "https://untrusted.example.invalid/", null],
        [
          "hosted Supabase",
          "https://enyfguwoqhcprqeuhain.supabase.co/auth/v1/settings",
          null,
        ],
      ])
        record({
          check: name,
          connected,
          ...(await forbidden(
            context,
            url,
            status,
            connected,
            connected
              ? "https://ghumnenp.vercel.app/login"
              : "http://localhost:3126/login",
          )),
        });
      await context.close();
    } finally {
      await browser.close();
    }
    await stop();
    stop = undefined;
  }
  simulationInputs();
  assert.equal(decoyHits, 0);
  fs.writeFileSync(
    path.join(evidence, "diagnostic.json"),
    JSON.stringify(
      {
        pass: true,
        results,
        decoyHits,
        applicationRoot: app,
        verificationRoot: root,
        requestInterception: false,
        originalSourceFallback: false,
        hostedRequests: 0,
        environmentProxyNamesPresent: Object.keys(process.env).filter((k) =>
          /^(?:http|https|all|no)_proxy$/i.test(k),
        ),
        canaryPrinted: false,
      },
      null,
      2,
    ) + "\n",
    { flag: "wx" },
  );
  console.log(
    JSON.stringify({
      diagnosticPassed: true,
      checks: results.length,
      unauthorizedListenerHits: decoyHits,
    }),
  );
} finally {
  if (stop) await stop();
  await new Promise((resolve) => decoy.close(resolve));
}
