import { spawnSync } from "node:child_process";
import { prepareMarketplacePreview } from "./prepare-marketplace-preview.mjs";

const production = process.argv.includes("--production");
const homepage = process.argv.includes("--homepage");
const marketplace = process.argv.includes("--marketplace");
if (marketplace) await prepareMarketplacePreview();
const result = spawnSync(
  process.execPath,
  [
    "node_modules/@playwright/test/cli.js",
    "test",
    ...process.argv
      .slice(2)
      .filter(
        (argument) =>
          !["--production", "--homepage", "--marketplace"].includes(argument),
      ),
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      GHUMNE_TEST_MODE: marketplace
        ? "marketplace"
        : homepage
          ? "homepage"
          : production
            ? "production"
            : "development",
    },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
