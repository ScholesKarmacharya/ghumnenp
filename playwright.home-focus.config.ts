import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { testOutputDir } from "./scripts/lib/playwright-output.ts";
import { signupMockConfiguration } from "./scripts/lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./scripts/lib/recovery-mock-configuration.mjs";
const site = process.env.GHUMNE_FOCUS_SITE ?? "";
const output = process.env.GHUMNE_FOCUS_OUTPUT ?? "";
if (
  !/^test-results\/auth-turn4hb2-[a-z0-9-]+\/site$/.test(site) ||
  output !==
    site.replace(
      /\/site$/,
      process.env.GHUMNE_FOCUS_CONNECTED === "1" ? "/connected" : "/browser",
    )
)
  throw new Error("A fresh, scoped Turn 4H-B.2 runner is required");
const connected = process.env.GHUMNE_FOCUS_CONNECTED === "1";
const workspace = resolve(fileURLToPath(new URL(".", import.meta.url)));
export default defineConfig({
  testDir: connected ? "./src/tests/connected" : "./src/tests/e2e",
  testMatch: connected
    ? "*.spec.ts"
    : [
        "auth-*.spec.ts",
        "homepage.spec.ts",
        "homepage-focus.spec.ts",
        "feedback-production.spec.ts",
        "marketplace*production.spec.ts",
        "test-infrastructure.spec.ts",
      ],
  outputDir: testOutputDir(output, workspace),
  reporter: [
    ["list"],
    [
      "json",
      {
        outputFile: resolve(
          workspace,
          output.replace(/\/(?:browser|connected)$/, "/browser-results.json"),
        ),
      },
    ],
  ],
  fullyParallel: false,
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
