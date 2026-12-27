import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { signupMockConfiguration } from "./scripts/lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./scripts/lib/recovery-mock-configuration.mjs";
import {
  readReleaseManifest,
  validateReleaseInputs,
  validateVerificationInputs,
  type ReleaseInput,
} from "./scripts/lib/auth-release-input.ts";

const workspace = resolve(fileURLToPath(new URL(".", import.meta.url)));
const site = process.env.GHUMNE_RELEASE_SITE ?? "";
const connected = process.env.GHUMNE_RELEASE_SUITE === "connected";
const output = process.env.GHUMNE_RELEASE_OUTPUT ?? "";
const manifest = readReleaseManifest(
  process.env.GHUMNE_RELEASE_MANIFEST ?? "",
  process.env.GHUMNE_RELEASE_MANIFEST_SHA256 ?? "",
) as ReturnType<typeof readReleaseManifest> & {
  verificationInputs: ReleaseInput[];
};
const source = validateReleaseInputs(
  process.env.GHUMNE_RELEASE_SOURCE,
  manifest,
  workspace,
  process.env.GHUMNE_RELEASE_COMPATIBILITY === "1",
);
validateVerificationInputs(source, manifest.verificationInputs, workspace);
validateVerificationInputs(
  workspace,
  manifest.verificationInputs.filter(
    (e) => e.path.startsWith("scripts/") || e.path.startsWith("playwright"),
  ),
  workspace,
);
if (
  !/^test-results\/auth-turn4hc2-[a-f0-9-]{36}\/site$/.test(site) ||
  output !== site.replace(/\/site$/, connected ? "/connected" : "/browser")
)
  throw new Error("Explicit scoped release test inputs are required");

export default defineConfig({
  testDir: resolve(source, connected ? "src/tests/connected" : "src/tests/e2e"),
  testMatch: connected
    ? "*.spec.ts"
    : process.env.GHUMNE_RELEASE_SUITE === "touch"
      ? "homepage.spec.ts"
      : [
          "auth-*.spec.ts",
          "homepage.spec.ts",
          "homepage-focus.spec.ts",
          "feedback-production.spec.ts",
          "marketplace*production.spec.ts",
          "test-infrastructure.spec.ts",
        ],
  ...(process.env.GHUMNE_RELEASE_SUITE === "touch"
    ? { grep: /Find My Trip closes the mobile menu and focuses the planner/ }
    : {}),
  outputDir: testOutputDir(output, workspace),
  reporter: [
    ["list"],
    [
      "json",
      { outputFile: resolve(workspace, site, "../browser-results.json") },
    ],
  ],
  workers: 1,
  retries: 0,
  globalSetup: "./scripts/setup-auth-test-server.mjs",
  metadata: {
    localTestServer: {
      kind: connected ? "connected" : "auth",
      workspace,
      site,
      tls: site.replace(/\/site$/, "/tls"),
      env: connected
        ? {}
        : {
            GHUMNE_SIGNUP_CONFIGURATION: signupMockConfiguration,
            GHUMNE_RECOVERY_CONFIGURATION: recoveryMockConfiguration,
            GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
              status: "mock",
              projectRef: "enyfguwoqhcprqeuhain",
              identityApiReviewed: true,
            }),
          },
    },
  },
  use: {
    baseURL: connected
      ? "https://ghumnenp.vercel.app"
      : "http://localhost:3126",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    trace: "off",
    video: "off",
    serviceWorkers: "block",
    ...(connected
      ? { ignoreHTTPSErrors: true, proxy: { server: "http://127.0.0.1:3132" } }
      : {}),
  },
});
