import base from "./playwright.deployment.config";
import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { testOutputDir } from "./scripts/lib/playwright-output";
if (process.env.GHUMNE_V3_DEVELOPMENT !== "1")
  throw new Error("Use the explicit V3 offline development runner");
const output = testOutputDir(
  `test-results/test-infrastructure-v3-dev-${randomUUID()}/browser`,
);
export default defineConfig({
  ...base,
  testMatch: "v3-development.spec.ts",
  testIgnore: [],
  outputDir: testOutputDir(output),
  reporter: [
    ["list"],
    ["json", { outputFile: resolve(output, "../results.json") }],
  ],
  timeout: 60000,
});
