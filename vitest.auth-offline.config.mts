import { defineConfig } from "vitest/config";
import path from "node:path";
import fs from "node:fs";
import original from "./vitest.config.mts";
import {
  simulationInputs,
  slash,
} from "./scripts/lib/offline-verification-input.mjs";

const { root, app, manifest, application } = simulationInputs();
const appPaths = new Set(
  application.buildInputs.map((entry: { path: string }) => entry.path),
);
const verificationPaths = new Set(
  manifest.inputs.map((entry: { path: string }) => entry.path),
);
const resolveLocal = (logical: string) => {
  for (const candidate of [
    logical,
    ...[
      ".ts",
      ".tsx",
      ".mts",
      ".mjs",
      ".js",
      ".json",
      ".css",
      ".webp",
      "/index.ts",
      "/index.tsx",
    ].map((suffix) => logical + suffix),
  ]) {
    if (appPaths.has(candidate)) return path.join(app, candidate);
    if (verificationPaths.has(candidate)) return path.join(root, candidate);
  }
  throw Error("Unallowlisted local test import: " + logical);
};
export default defineConfig({
  ...original,
  root,
  resolve: { alias: [] },
  plugins: [
    {
      name: "pinned-two-root-imports",
      enforce: "pre",
      resolveId(source, importer) {
        if (source.startsWith("@/"))
          return resolveLocal("src/" + source.slice(2));
        if (
          source.startsWith(".") &&
          importer &&
          !importer.includes("node_modules")
        ) {
          const physical = importer.split("?")[0]!;
          const base =
            physical.startsWith(app + path.sep) ||
            slash(physical).startsWith(slash(app) + "/")
              ? app
              : root;
          const logical = slash(
            path.relative(base, path.resolve(path.dirname(physical), source)),
          );
          if (logical.startsWith("../"))
            throw Error("Test import escapes isolated roots");
          if (
            fs.existsSync(path.join(base, logical)) ||
            /^(?:src|scripts|public)\//.test(logical)
          )
            return resolveLocal(logical);
        }
      },
    },
  ],
  test: {
    ...original.test,
    include: ["src/tests/unit/*.test.ts"],
    maxWorkers: 1,
    fileParallelism: false,
    reporters: ["default", "json"],
    outputFile: process.env.GHUMNE_OFFLINE_UNIT_REPORT,
  },
});
