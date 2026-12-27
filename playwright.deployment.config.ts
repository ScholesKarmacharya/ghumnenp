import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import {
  browserProxy,
  resolverRules,
} from "./scripts/lib/loopback-proxy-policy.ts";

if (process.env.GHUMNE_DEPLOYMENT_VERIFICATION !== "1")
  throw new Error("Use the offline test:deployment runner");

const root = fileURLToPath(new URL(".", import.meta.url));
const output = testOutputDir(
  `test-results/test-infrastructure-deployment-${randomUUID()}/browser`,
  root,
);

export default defineConfig({
  testDir: "./src/tests/e2e",
  testIgnore: [
    "v3-development.spec.ts",
    "v41-development.spec.ts",
    "v42-development.spec.ts",
  ],
  testMatch:
    process.env.GHUMNE_DEPLOYMENT_SUITE === "auth"
      ? "auth-*.spec.ts"
      : [
          "auth-*.spec.ts",
          "branding.spec.ts",
          "homepage.spec.ts",
          "homepage-focus.spec.ts",
          "feedback-production.spec.ts",
          "marketplace*production.spec.ts",
          "public-foundation.spec.ts",
          "v3-*.spec.ts",
          "v4-*.spec.ts",
          "v41-*.spec.ts",
          "v42-*.spec.ts",
        ],
  outputDir: testOutputDir(output, root),
  workers: 1,
  retries: 0,
  fullyParallel: false,
  reporter: [
    ["list"],
    ["json", { outputFile: resolve(output, "../results.json") }],
  ],
  globalSetup: "./scripts/setup-deployment-test.mjs",
  use: {
    baseURL: "http://localhost:3126",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    serviceWorkers: "block",
    proxy: browserProxy(false),
    launchOptions: { args: [resolverRules] },
    trace: "off",
    video: "off",
  },
});
