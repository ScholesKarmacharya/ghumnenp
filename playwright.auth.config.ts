import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./src/tests/e2e",
  testMatch: [
    "auth-confirmation.spec.ts",
    "feedback-production.spec.ts",
    "marketplace-production.spec.ts",
  ],
  outputDir: testOutputDir("test-results/auth-browser/browser"),
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3126",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    trace: "off",
  },
  webServer: {
    command:
      "node node_modules/next/dist/bin/next start --hostname localhost --port 3126",
    url: "http://localhost:3126",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
});
