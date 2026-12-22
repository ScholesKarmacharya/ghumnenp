import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./src/tests/connected",
  testMatch: "*.spec.ts",
  outputDir: testOutputDir("test-results/auth-turn4hb/connected"),
  fullyParallel: false,
  workers: 1,
  globalSetup: "./scripts/setup-auth-test-server.mjs",
  metadata: { localTestServer: { kind: "connected" } },
  retries: 0,
  reporter: [
    ["list"],
    [
      "json",
      { outputFile: "test-results/auth-turn4hb/connected-results.json" },
    ],
  ],
  use: {
    baseURL: "https://ghumnenp.vercel.app",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    ignoreHTTPSErrors: true, // Ephemeral loopback cert only; never used for hosted TLS.
    proxy: { server: "http://127.0.0.1:3132" },
    serviceWorkers: "block",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
});
