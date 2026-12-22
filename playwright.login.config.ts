import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./src/tests/e2e",
  testMatch: [
    "auth-login.spec.ts",
    "auth-confirmation.spec.ts",
    "feedback-production.spec.ts",
    "marketplace-production.spec.ts",
    "marketplace-comparison-production.spec.ts",
    "marketplace-detail-production.spec.ts",
  ],
  outputDir: testOutputDir("test-results/auth-turn4a/browser"),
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
  globalSetup: "./scripts/setup-auth-test-server.mjs",
  metadata: {
    localTestServer: {
      kind: "auth",
      site: "test-results/auth-turn4a/site",
      env: {
        NEXT_TELEMETRY_DISABLED: "1",
        GHUMNE_OFFLINE_AUTH_TEST: "1",
        NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          "sb_publishable_INERT_AUTH_UI_ONLY",
      },
    },
  },
});
