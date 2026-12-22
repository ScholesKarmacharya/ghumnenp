// Test-only source-root-bound development preview. Never a hosted environment.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
const root = realpathSync(fileURLToPath(new URL("..", import.meta.url)));
if (realpathSync(process.cwd()) !== root)
  throw new Error("Run inside the explicit V3 application source");
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) =>
    /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
      name,
    ),
  ),
);
Object.assign(env, {
  NEXT_TELEMETRY_DISABLED: "1",
  GHUMNE_DEPLOYMENT_VERIFICATION: "1",
  GHUMNE_V3_DEVELOPMENT: "1",
  GHUMNE_OFFLINE_VERIFICATION: "1",
  GHUMNE_OFFLINE_PORTS: "3126,3127",
  NODE_OPTIONS:
    "--import=" +
    pathToFileURL(resolve(root, "scripts/lib/offline-verification-network.mjs"))
      .href,
});
const result = spawnSync(
  process.execPath,
  [
    resolve(root, "node_modules/@playwright/test/cli.js"),
    "test",
    "--config=playwright.v3-development.config.ts",
    ...process.argv.slice(2),
  ],
  { cwd: root, env, stdio: "inherit", shell: false, windowsHide: true },
);
if (result.error) throw result.error;
process.exitCode = result.signal ? 1 : (result.status ?? 1);
