import { defineConfig } from "@playwright/test";
import { realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { testOutputDir } from "./scripts/lib/playwright-output";
import {
  browserProxy,
  resolverRules,
} from "./scripts/lib/loopback-proxy-policy";
const root = realpathSync(fileURLToPath(new URL(".", import.meta.url)));
const run = process.env.GHUMNE_V3_CONNECTED_RUN;
if (
  process.env.GHUMNE_CONNECTED_AUTH_TEST !== "1" ||
  !run ||
  !/^[a-f0-9-]{36}$/.test(run)
)
  throw new Error("Explicit isolated connected runner required");
const directory = `test-results/test-infrastructure-v3-connected-${run}`;
const output = testOutputDir(`${directory}/connected`, root);
export default defineConfig({
  testDir: "./src/tests/connected",
  testMatch: "*.spec.ts",
  outputDir: testOutputDir(output, root),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  globalSetup: "./scripts/setup-v3-connected.mjs",
  metadata: {
    localTestServer: {
      kind: "connected",
      workspace: root,
      site: ".",
      tls: `${directory}/tls`,
      strictOffline: true,
    },
  },
  reporter: [
    ["list"],
    ["json", { outputFile: resolve(output, "../results.json") }],
  ],
  use: {
    baseURL: "https://ghumnenp.vercel.app",
    browserName: "chromium",
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
    ignoreHTTPSErrors: true,
    proxy: browserProxy(true),
    launchOptions: { args: [resolverRules] },
    serviceWorkers: "block",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
});
