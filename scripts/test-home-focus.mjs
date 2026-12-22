// Local only; every build, output and receipt gets a new directory. No deletion.
import { randomUUID, createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { testOutputDir } from "./lib/playwright-output.ts";
import { runLocalNode } from "./lib/run-local-node.ts";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";
const connected = process.argv.includes("--connected");
const id = randomUUID();
const root = `test-results/auth-turn4hb2-${id}`;
const site = root + "/site",
  output = root + (connected ? "/connected" : "/browser");
const evidence = "build/test-home-focus-4hb2/" + id;
testOutputDir(output);
await mkdir(root);
await mkdir(site);
await mkdir(evidence, { recursive: true });
if ((await readdir(root)).some((name) => name.startsWith(".env")))
  throw new Error("Unexpected environment file");
for (const name of [
  "src",
  "public",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "next.config.ts",
  "postcss.config.mjs",
  "next-env.d.ts",
  "AGENTS.md",
  "scripts/lib",
])
  await cp(resolve(name), resolve(site, name), { recursive: true });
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
  GHUMNE_FOCUS_SITE: site,
  GHUMNE_FOCUS_OUTPUT: output,
  GHUMNE_FOCUS_CONNECTED: connected ? "1" : "0",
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
const sources = {};
for (const path of [
  "src/components/home/home-enhancements.tsx",
  "src/components/layout/site-navigation.tsx",
])
  sources[path] = createHash("sha256")
    .update(await readFile(path))
    .digest("hex");
const record = {
  id,
  site,
  output,
  evidence,
  connected,
  sources,
  args: process.argv.slice(2),
};
await writeFile(evidence + "/run.json", JSON.stringify(record, null, 2));
if (connected) {
  await mkdir(root + "/tls");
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
      root + "/tls/key.pem",
      "-out",
      root + "/tls/cert.pem",
    ],
    { env, stdio: "pipe" },
  );
  if (cert.status !== 0)
    throw new Error("Could not create isolated test certificate");
}
const build = runLocalNode(
  ["node_modules/next/dist/bin/next", "build", resolve(site)],
  {
    env: {
      ...env,
      NODE_OPTIONS: `--import=${pathToFileURL(resolve(connected ? "scripts/lib/connected-auth-network.mjs" : "scripts/lib/block-auth-test-network.mjs")).href}`,
    },
    log: evidence + "/build.log",
  },
);
record.buildExit = build.exitCode;
if (build.exitCode === 0 && !process.argv.includes("--build-only")) {
  const run = runLocalNode(
    [
      resolve("node_modules/@playwright/test/cli.js"),
      "test",
      "--config=" + resolve("playwright.home-focus.config.ts"),
      `--output=${testOutputDir(output)}`,
      ...process.argv
        .slice(2)
        .filter((arg) => !["--connected", "--build-only"].includes(arg)),
    ],
    { env, cwd: resolve(site), echo: false, log: evidence + "/browser.log" },
  );
  record.browserExit = run.exitCode;
  const privateMarker = [
    "Inert-only-password-123",
    "INERT_PRIVATE_",
    "INERT_REFRESH_",
    "INERT_email_",
    "INERT_recovery_",
    "eyJhbGciOiJIUzI1Ni",
  ].some((marker) => run.output.includes(marker));
  record.privateMarker = privateMarker;
  if (privateMarker)
    process.stdout.write("Inert credential marker detected in local log\n");
  else process.stdout.write(run.output);
  process.exitCode = privateMarker ? 1 : run.exitCode;
  await cp(root + "/browser-results.json", evidence + "/browser-results.json");
} else process.exitCode = build.exitCode;
await writeFile(evidence + "/run.json", JSON.stringify(record, null, 2));
console.log(JSON.stringify({ ghumneFocusRun: record }));
