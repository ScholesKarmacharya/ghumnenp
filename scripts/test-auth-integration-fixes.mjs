import { testOutputDir } from "./lib/playwright-output.ts";
import { runLocalNode } from "./lib/run-local-node.ts";
import { cp, mkdir, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";
const accountConfiguration = JSON.stringify({
  status: "mock",
  projectRef: "enyfguwoqhcprqeuhain",
  identityApiReviewed: true,
});
const root = resolve(".");
const site = resolve("test-results/auth-turn4ha/site");
await mkdir(site, { recursive: true });
if ((await readdir(site)).some((name) => name.startsWith(".env")))
  throw new Error("Unexpected isolated Auth environment file");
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
  await cp(resolve(root, name), resolve(site, name), { recursive: true });
const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_INERT_AUTH_UI_ONLY",
  GHUMNE_OFFLINE_AUTH_TEST: "1",
  GHUMNE_ACCOUNT_CONFIGURATION: accountConfiguration,
  GHUMNE_SIGNUP_CONFIGURATION: signupMockConfiguration,
  GHUMNE_RECOVERY_CONFIGURATION: recoveryMockConfiguration,
};
const preload = `--import=${pathToFileURL(resolve("scripts/lib/block-auth-test-network.mjs")).href}`;
const build = runLocalNode(["node_modules/next/dist/bin/next", "build", site], {
  env: { ...env, NODE_OPTIONS: preload },
});
if (build.error) throw new Error("Isolated Auth build could not start");
if (build.status !== 0) process.exit(build.status ?? 1);
if (!process.argv.includes("--build-only")) {
  const run = runLocalNode(
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "--config=playwright.auth-integration-fixes.config.ts",
      `--output=${testOutputDir("test-results/auth-turn4ha/browser")}`,
      ...process.argv.slice(2),
    ],
    { env },
  );
  if (run.error) throw new Error("Isolated Auth browser tests could not start");
  process.exitCode = run.status ?? 1;
}
