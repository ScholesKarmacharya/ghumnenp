import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { defineConfig } from "@playwright/test";

const homepage = process.env.GHUMNE_TEST_MODE === "homepage";
const marketplace = process.env.GHUMNE_TEST_MODE === "marketplace";
const production = process.env.GHUMNE_TEST_MODE === "production" || homepage;
const port = marketplace ? 3127 : production ? 3126 : 3000;

export default defineConfig({
  testDir: "./src/tests/e2e",
  testMatch: marketplace
    ? [
        "marketplace.spec.ts",
        "marketplace-refinement.spec.ts",
        "marketplace-design.spec.ts",
        "marketplace-comparison.spec.ts",
        "marketplace-detail.spec.ts",
        "marketplace-detail-design.spec.ts",
        "marketplace-detail-navigation.spec.ts",
      ]
    : homepage
      ? "homepage.spec.ts"
      : production
        ? [
            "feedback-production.spec.ts",
            "marketplace-production.spec.ts",
            "marketplace-comparison-production.spec.ts",
            "marketplace-detail-production.spec.ts",
          ]
        : "feedback.spec.ts",
  outputDir: testOutputDir(
    `test-results/playwright-${marketplace ? "marketplace" : homepage ? "homepage" : production ? "production" : "feedback"}/browser`,
  ),
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `node node_modules/next/dist/bin/next ${production ? "start" : "dev"}${marketplace ? " test-results/marketplace-turn2a/dev-site" : ""} --hostname localhost --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !production && !marketplace,
    timeout: 120_000,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
});
