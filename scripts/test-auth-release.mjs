// Explicit-source compatibility build runner, never a release export or uploader.
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile, cp, readdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import {
  readReleaseManifest,
  validateReleaseInputs,
  validateVerificationInputs,
  sha256,
} from "./lib/auth-release-input.ts";
import { runLocalNode } from "./lib/run-local-node.ts";
import { testOutputDir } from "./lib/playwright-output.ts";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";

const workspace = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const options = {};
for (let i = 0; i < args.length; i++) {
  const key = args[i];
  if (
    (key === "--compatibility" || key === "--build-only") &&
    options[key] === undefined
  )
    options[key] = true;
  else if (
    [
      "--source-root",
      "--manifest",
      "--manifest-sha256",
      "--suite",
      "--repeat",
    ].includes(key) &&
    typeof args[i + 1] === "string" &&
    !args[i + 1].startsWith("--") &&
    options[key] === undefined
  )
    options[key] = args[++i];
  else throw new Error("Unknown or duplicate test runner argument");
}
if (!options["--manifest"] || !options["--manifest-sha256"])
  throw new Error("An explicit manifest and its SHA-256 are required");
const manifest = readReleaseManifest(
  options["--manifest"],
  options["--manifest-sha256"],
);
const source = validateReleaseInputs(
  options["--source-root"],
  manifest,
  workspace,
  options["--compatibility"] === true,
);
validateVerificationInputs(source, manifest.verificationInputs, workspace);
const toolInputs = manifest.verificationInputs.filter(
  (e) => e.path.startsWith("scripts/") || e.path.startsWith("playwright"),
);
validateVerificationInputs(workspace, toolInputs, workspace);
const suite = options["--suite"] ?? "all";
if (!["all", "connected", "touch"].includes(suite))
  throw new Error("Invalid test suite");
const repeat = Number(options["--repeat"] ?? 1);
if (!Number.isInteger(repeat) || repeat < 1 || repeat > 100)
  throw new Error("Invalid repetition count");
const connected = suite === "connected";
const root = `test-results/auth-turn4hc2-${randomUUID()}`;
const site = root + "/site";
const output = root + (connected ? "/connected" : "/browser");
testOutputDir(output, workspace);
const evidence = root.replace(
  "test-results/",
  "build/auth-public-foundation-4hc2/",
);
await mkdir(resolve(workspace, root)); // EEXIST is fatal, never reuse/delete.
await mkdir(resolve(workspace, site));
await mkdir(resolve(workspace, evidence), { recursive: true });
for (const entry of manifest.buildInputs) {
  const bytes = await readFile(resolve(source, entry.path));
  if (sha256(bytes) !== entry.sha256)
    throw new Error("Source changed before copy");
  const target = resolve(workspace, site, entry.path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes, { flag: "wx" });
}
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) =>
    /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
      key,
    ),
  ),
);
Object.assign(env, {
  NODE_ENV: "production",
  NEXT_TELEMETRY_DISABLED: "1",
  GHUMNE_OFFLINE_AUTH_TEST: "1",
  GHUMNE_RELEASE_SITE: site,
  GHUMNE_RELEASE_OUTPUT: output,
  GHUMNE_RELEASE_SUITE: suite,
  GHUMNE_RELEASE_SOURCE: source,
  GHUMNE_RELEASE_MANIFEST: resolve(options["--manifest"]),
  GHUMNE_RELEASE_MANIFEST_SHA256: options["--manifest-sha256"],
  GHUMNE_RELEASE_COMPATIBILITY: options["--compatibility"] ? "1" : "0",
  NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_INERT_AUTH_UI_ONLY",
  GHUMNE_SIGNUP_CONFIGURATION: connected
    ? JSON.stringify({
        ...JSON.parse(signupMockConfiguration),
        status: "reviewed",
      })
    : signupMockConfiguration,
  GHUMNE_RECOVERY_CONFIGURATION: connected
    ? JSON.stringify({
        ...JSON.parse(recoveryMockConfiguration),
        status: "reviewed",
      })
    : recoveryMockConfiguration,
  GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
    status: connected ? "reviewed" : "mock",
    projectRef: "enyfguwoqhcprqeuhain",
    identityApiReviewed: true,
  }),
  ...(connected ? { GHUMNE_CONNECTED_AUTH_TEST: "1" } : {}),
});
const record = {
  source,
  sourceMode: options["--compatibility"]
    ? "explicit-compatibility-input"
    : "explicit-isolated-input",
  manifestSha256: options["--manifest-sha256"],
  site,
  output,
  evidence,
  suite,
  repeat,
  simulation: false,
  officialCandidate: false,
  files: manifest.buildInputs,
  verificationInputs: manifest.verificationInputs,
};
const receipt = resolve(workspace, evidence, "run.json");
await writeFile(receipt, JSON.stringify(record, null, 2));
if (connected) {
  await mkdir(resolve(workspace, root, "tls"));
  const cert = spawnSync(
    process.platform === "win32"
      ? "C:/Program Files/Git/mingw64/bin/openssl.exe"
      : "openssl",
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
      resolve(workspace, root, "tls/key.pem"),
      "-out",
      resolve(workspace, root, "tls/cert.pem"),
    ],
    { env, stdio: "pipe", windowsHide: true },
  );
  if (cert.status !== 0) throw new Error("Local test certificate failed");
}
const build = runLocalNode(
  [
    resolve(workspace, "node_modules/next/dist/bin/next"),
    "build",
    resolve(workspace, site),
  ],
  {
    env: {
      ...env,
      NODE_OPTIONS: `--import=${pathToFileURL(resolve(workspace, connected ? "scripts/lib/connected-auth-network.mjs" : "scripts/lib/block-auth-test-network.mjs")).href}`,
    },
    log: resolve(workspace, evidence, "build.log"),
  },
);
record.buildExit = build.exitCode;
process.exitCode = build.exitCode;
if (build.exitCode === 0) {
  const scripts = [];
  async function scanScripts(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) await scanScripts(path);
      else if (entry.name.endsWith(".js")) scripts.push(path);
    }
  }
  await scanScripts(resolve(workspace, site, ".next/static"));
  record.clientScriptsScanned = scripts.length;
  const markers = [
    "Inert-only-password-123",
    "INERT_PRIVATE_",
    "INERT_REFRESH_",
    "INERT_email_",
    "INERT_recovery_",
    "eyJhbGciOiJIUzI1Ni",
  ];
  for (const path of scripts) {
    const text = await readFile(path, "utf8");
    if (markers.some((marker) => text.includes(marker))) {
      record.clientPrivateMarker = true;
      process.exitCode = 1;
    }
  }
}
if (
  build.exitCode === 0 &&
  !record.clientPrivateMarker &&
  !options["--build-only"]
) {
  const result = runLocalNode(
    [
      resolve(workspace, "node_modules/@playwright/test/cli.js"),
      "test",
      "--config=" + resolve(workspace, "playwright.auth-release.config.ts"),
      "--output=" + testOutputDir(output, workspace),
      "--repeat-each=" + repeat,
    ],
    {
      env,
      cwd: resolve(workspace, site),
      echo: false,
      log: resolve(workspace, evidence, "browser.log"),
    },
  );
  record.browserExit = result.exitCode;
  const privateMarker = [
    "Inert-only-password-123",
    "INERT_PRIVATE_",
    "INERT_REFRESH_",
    "INERT_email_",
    "INERT_recovery_",
    "eyJhbGciOiJIUzI1Ni",
  ].some((marker) => result.output.includes(marker));
  record.privateMarker = privateMarker;
  if (!privateMarker) process.stdout.write(result.output);
  else process.stdout.write("Private inert marker found in test output\n");
  process.exitCode = privateMarker ? 1 : result.exitCode;
  try {
    await cp(
      resolve(workspace, root, "browser-results.json"),
      resolve(workspace, evidence, "browser-results.json"),
    );
  } catch {
    record.missingReporter = true;
    process.exitCode = 1;
  }
}
for (const entry of manifest.buildInputs)
  if (sha256(await readFile(resolve(source, entry.path))) !== entry.sha256) {
    record.sourceDrift = true;
    process.exitCode = 1;
  }
try {
  validateVerificationInputs(source, manifest.verificationInputs, workspace);
  validateVerificationInputs(workspace, toolInputs, workspace);
} catch {
  record.verificationDrift = true;
  process.exitCode = 1;
}
if (
  (await readdir(resolve(workspace, site))).some((n) => n.startsWith(".env"))
) {
  record.environmentFile = true;
  process.exitCode = 1;
}
record.exitCode = process.exitCode ?? 0;
await writeFile(receipt, JSON.stringify(record, null, 2));
console.log(
  JSON.stringify({
    authReleaseCompatibilityRun: {
      site,
      evidence,
      buildExit: record.buildExit,
      browserExit: record.browserExit,
      exitCode: record.exitCode,
    },
  }),
);
