import { testOutputDir } from "./lib/playwright-output.ts";
import { runLocalNode } from "./lib/run-local-node.ts";
import { spawnSync } from "node:child_process";
import { cp, mkdir, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";
const site = resolve("test-results/auth-turn4hb/site");
await mkdir(site, { recursive: true });
if ((await readdir(site)).some((n) => n.startsWith(".env")))
  throw new Error("Unexpected isolated environment file");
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
// Only OS essentials. Never inherit real Auth configs, tokens, proxies or NODE_OPTIONS.
const env = Object.fromEntries(
  Object.entries(process.env).filter(([k]) =>
    /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
      k,
    ),
  ),
);
Object.assign(env, {
  NODE_ENV: "production",
  NEXT_TELEMETRY_DISABLED: "1",
  GHUMNE_OFFLINE_AUTH_TEST: "1",
  GHUMNE_CONNECTED_AUTH_TEST: "1",
  NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    "sb_publishable_INERT_CONNECTED_TEST_ONLY",
  // Explicit isolated test policies ONLY. No hosted policy has been verified.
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
});
await mkdir("test-results/auth-turn4hb/tls", { recursive: true });
// An ephemeral self-signed TEST certificate, no system trust-store modification.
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
    "test-results/auth-turn4hb/tls/key.pem",
    "-out",
    "test-results/auth-turn4hb/tls/cert.pem",
  ],
  { env, stdio: "pipe" },
);
if (cert.status !== 0)
  throw new Error("Local test TLS certificate could not be generated");
const build = runLocalNode(["node_modules/next/dist/bin/next", "build", site], {
  env: {
    ...env,
    NODE_OPTIONS: `--import=${pathToFileURL(resolve("scripts/lib/connected-auth-network.mjs")).href}`,
  },
});
if (build.status !== 0) process.exit(build.status ?? 1);
if (!process.argv.includes("--build-only")) {
  const run = runLocalNode(
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "--config=playwright.connected-auth.config.ts",
      `--output=${testOutputDir("test-results/auth-turn4hb/connected")}`,
      ...process.argv.slice(2),
    ],
    { env, echo: false },
  );
  const log = (run.stdout ?? "") + (run.stderr ?? "");
  await writeFile("test-results/auth-turn4hb/connected-run.log", log);
  const leak = [
    "Inert-only-password-123",
    "Inert-replacement-password-456",
    "INERT_PRIVATE_",
    "INERT_REFRESH_",
    "INERT_email_",
    "INERT_recovery_",
    "eyJhbGciOiJIUzI1Ni",
  ].some((marker) => log.includes(marker));
  await writeFile(
    "test-results/auth-turn4hb/log-scan.json",
    JSON.stringify({ targetedSensitiveMarkerLeak: leak }),
  );
  if (leak) {
    console.error(
      "Connected test output contained an inert sensitive marker; inspect private local evidence",
    );
    process.exitCode = 1;
  } else {
    process.stdout.write(log);
    process.exitCode = run.status ?? 1;
  }
}
