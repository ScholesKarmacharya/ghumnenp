import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startLocalTestServer } from "./lib/local-test-server.ts";
import { signupMockConfiguration } from "./lib/signup-mock-configuration.mjs";
import { recoveryMockConfiguration } from "./lib/recovery-mock-configuration.mjs";

export default async function setup(config) {
  if (process.env.GHUMNE_DEPLOYMENT_VERIFICATION !== "1")
    throw new Error("Offline deployment test runner required");
  const workspace = resolve(fileURLToPath(new URL("..", import.meta.url)));
  const output = config.projects[0]?.outputDir;
  const development = process.env.GHUMNE_V3_DEVELOPMENT === "1";
  if (!output) throw new Error("Scoped browser output required");
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) =>
      /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
        name,
      ),
    ),
  );
  return startLocalTestServer({
    cwd: workspace,
    script: resolve(workspace, "scripts/serve-deployment-test.mjs"),
    ports: [3126, 3127],
    receipt: resolve(output, "../server-lifecycle.jsonl"),
    preload: pathToFileURL(
      resolve(workspace, "scripts/lib/offline-server-network.mjs"),
    ).href,
    env: {
      ...env,
      NODE_ENV: development ? "development" : "production",
      GHUMNE_V3_DEVELOPMENT: development ? "1" : "0",
      NEXT_TELEMETRY_DISABLED: "1",
      GHUMNE_DEPLOYMENT_VERIFICATION: "1",
      GHUMNE_OFFLINE_AUTH_TEST: "1",
      GHUMNE_STRICT_LOOPBACK: "1",
      GHUMNE_OFFLINE_VERIFICATION: "1",
      GHUMNE_OFFLINE_PORTS: "3126,3127",
      GHUMNE_TEST_SITE: workspace,
      GHUMNE_TEST_EXPECTED_APP_ROOT: workspace,
      NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_INERT_AUTH_UI_ONLY",
      GHUMNE_SIGNUP_CONFIGURATION: signupMockConfiguration,
      GHUMNE_RECOVERY_CONFIGURATION: recoveryMockConfiguration,
      GHUMNE_ACCOUNT_CONFIGURATION: JSON.stringify({
        status: "mock",
        projectRef: "enyfguwoqhcprqeuhain",
        identityApiReviewed: true,
      }),
    },
  });
}
