import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { defineConfig } from "@playwright/test";
import { signupMockConfiguration } from "./scripts/lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./scripts/lib/recovery-mock-configuration.mjs";
export default defineConfig({
  testDir: "./src/tests/e2e",
  testMatch: [
    "auth-account.spec.ts",
    "auth-integration-fixes.spec.ts",
    "test-infrastructure.spec.ts",
    "homepage.spec.ts",
    "auth-recovery.spec.ts",
    "auth-signup.spec.ts",
    "auth-login.spec.ts",
    "auth-confirmation.spec.ts",
    "feedback-production.spec.ts",
    "marketplace-production.spec.ts",
    "marketplace-comparison-production.spec.ts",
    "marketplace-detail-production.spec.ts",
  ],
  outputDir: testOutputDir("test-results/auth-turn4ha/browser"),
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
      site: "test-results/auth-turn4ha/site",
      env: {
        NEXT_TELEMETRY_DISABLED: "1",
        GHUMNE_OFFLINE_AUTH_TEST: "1",
        GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
          status: "mock",
          projectRef: "enyfguwoqhcprqeuhain",
          identityApiReviewed: true,
        }),
        GHUMNE_SIGNUP_CONFIGURATION: signupMockConfiguration,
        GHUMNE_RECOVERY_CONFIGURATION: recoveryMockConfiguration,
        NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          "sb_publishable_INERT_AUTH_UI_ONLY",
      },
    },
  },
});
