// Local Production-build UI regression only. Never authenticates with a provider.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const workspace = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const auth = args[0] === "--auth-only";
if (auth) args.shift();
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
  GHUMNE_DEPLOYMENT_SUITE: auth ? "auth" : "public-and-auth",
  GHUMNE_OFFLINE_VERIFICATION: "1",
  GHUMNE_OFFLINE_PORTS: "3126,3127",
  NODE_OPTIONS:
    "--import=" +
    pathToFileURL(
      resolve(workspace, "scripts/lib/offline-verification-network.mjs"),
    ).href,
});
const result = spawnSync(
  process.execPath,
  [
    resolve(workspace, "node_modules/@playwright/test/cli.js"),
    "test",
    "--config=playwright.deployment.config.ts",
    ...args,
  ],
  { cwd: workspace, env, stdio: "inherit", shell: false, windowsHide: true },
);
if (result.error) throw result.error;
process.exitCode = result.signal ? 1 : (result.status ?? 1);
