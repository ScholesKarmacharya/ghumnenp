import { defineConfig } from "@playwright/test";
import { resolve, relative } from "node:path";
import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import {
  simulationInputs,
  slash,
} from "./scripts/lib/offline-verification-input.mjs";
import { signupMockConfiguration } from "./scripts/lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./scripts/lib/recovery-mock-configuration.mjs";
import {
  browserProxy,
  resolverRules,
} from "./scripts/lib/loopback-proxy-policy.ts";

const { root, app } = simulationInputs();
const suite = process.env.GHUMNE_RELEASE_SUITE;
if (
  ![
    "all",
    "connected",
    "touch",
    "history",
    "history-repeat",
    "navigation",
  ].includes(suite ?? "")
)
  throw Error("Explicit suite required");
const connected = suite === "connected";
const output = process.env.GHUMNE_RELEASE_OUTPUT ?? "";
const site = slash(relative(root, app));
export default defineConfig({
  testDir: resolve(root, connected ? "src/tests/connected" : "src/tests/e2e"),
  testMatch: connected
    ? "*.spec.ts"
    : suite === "touch"
      ? "homepage.spec.ts"
      : ["history", "history-repeat", "navigation"].includes(suite ?? "")
        ? "homepage-focus.spec.ts"
        : [
            "auth-*.spec.ts",
            "homepage.spec.ts",
            "homepage-focus.spec.ts",
            "branding.spec.ts",
            "feedback-production.spec.ts",
            "marketplace*production.spec.ts",
            "test-infrastructure.spec.ts",
          ],
  ...(suite === "touch"
    ? { grep: /Find My Trip closes the mobile menu and focuses the planner/ }
    : ["history", "history-repeat"].includes(suite ?? "")
      ? {
          grep: /unmount removes the handoff listener and cannot focus a detached planner/,
        }
      : {}),
  outputDir: testOutputDir(output, root),
  reporter: [
    ["list"],
    ["json", { outputFile: process.env.GHUMNE_OFFLINE_BROWSER_REPORT }],
  ],
  workers: 1,
  retries: 0,
  globalSetup: "./scripts/setup-auth-test-server.mjs",
  metadata: {
    localTestServer: {
      kind: connected ? "connected" : "auth",
      strictOffline: true,
      workspace: root,
      site,
      tls: site.replace(/\/site$/, "/tls"),
      env: connected
        ? { NEXT_PRIVATE_OUTPUT_TRACE_ROOT: root }
        : {
            NEXT_PRIVATE_OUTPUT_TRACE_ROOT: root,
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
    launchOptions: {
      args: [resolverRules],
    },
    proxy: browserProxy(connected),
    ...(connected ? { ignoreHTTPSErrors: true } : {}),
  },
});
