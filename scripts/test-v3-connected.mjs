// Executes real local application handlers with an in-memory provider model.
// No candidate copying, broad-workspace fallback, hosted Auth or real credentials.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";
const root = fs.realpathSync(fileURLToPath(new URL("..", import.meta.url)));
if (fs.realpathSync(process.cwd()) !== root)
  throw new Error("Run inside the explicit V3 source root");
if (!fs.existsSync(resolve(root, ".next/BUILD_ID")))
  throw new Error("Build the current isolated source first");
const id = randomUUID();
const directory = resolve(
  root,
  `test-results/test-infrastructure-v3-connected-${id}`,
);
const tls = resolve(directory, "tls");
fs.mkdirSync(tls, { recursive: true });
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) =>
    /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
      name,
    ),
  ),
);
const openssl =
  process.platform === "win32"
    ? "C:/Program Files/Git/mingw64/bin/openssl.exe"
    : "openssl";
const cert = spawnSync(
  openssl,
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
    resolve(tls, "key.pem"),
    "-out",
    resolve(tls, "cert.pem"),
  ],
  { cwd: root, env, encoding: "utf8", shell: false, windowsHide: true },
);
if (cert.status !== 0 || cert.signal || cert.error)
  throw new Error(
    "Ephemeral local TLS setup failed; no hosted operation attempted",
  );
Object.assign(env, {
  NEXT_TELEMETRY_DISABLED: "1",
  GHUMNE_CONNECTED_AUTH_TEST: "1",
  GHUMNE_V3_CONNECTED_RUN: id,
  GHUMNE_OFFLINE_VERIFICATION: "1",
  GHUMNE_OFFLINE_PORTS: "3132,3133,3134,3135",
  GHUMNE_SIGNUP_CONFIGURATION: JSON.stringify({
    ...JSON.parse(signupMockConfiguration),
    status: "reviewed",
  }),
  GHUMNE_RECOVERY_CONFIGURATION: JSON.stringify({
    ...JSON.parse(recoveryMockConfiguration),
    status: "reviewed",
  }),
  GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
    status: "reviewed",
    projectRef: "enyfguwoqhcprqeuhain",
    identityApiReviewed: true,
  }),
  NODE_OPTIONS:
    "--import=" +
    pathToFileURL(resolve(root, "scripts/lib/offline-verification-network.mjs"))
      .href,
});
const result = spawnSync(
  process.execPath,
  [
    resolve(root, "node_modules/@playwright/test/cli.js"),
    "test",
    "--config=playwright.v3-connected.config.ts",
    ...process.argv.slice(2),
  ],
  {
    cwd: root,
    env,
    encoding: "utf8",
    shell: false,
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  },
);
const log = (result.stdout ?? "") + (result.stderr ?? "");
fs.writeFileSync(resolve(directory, "run.log"), log, { flag: "wx" });
const leak = [
  "Inert-only-password-123",
  "Inert-replacement-password-456",
  "INERT_PRIVATE_",
  "INERT_REFRESH_",
  "INERT_email_",
  "INERT_recovery_",
  "eyJhbGciOiJIUzI1Ni",
].some((v) => log.includes(v));
const exitCode =
  leak || result.signal || result.error ? 1 : (result.status ?? 1);
fs.writeFileSync(
  resolve(directory, "receipt.json"),
  JSON.stringify(
    {
      source: root,
      id,
      exitCode,
      sensitiveTestMarkerInOutput: leak,
      actualHostedRequests: "blocked",
      provider: "stateful in-memory mock",
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify({
    id,
    exitCode,
    evidence: directory,
    ...(!leak
      ? { output: log.slice(-6000) }
      : {
          output: "Test markers found in private local log; output withheld.",
        }),
  }),
);
process.exitCode = exitCode;
