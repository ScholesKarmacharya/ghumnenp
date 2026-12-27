import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { startLocalTestServer } from "./lib/local-test-server.ts";
export default async function setup(config) {
  const options = config.metadata.localTestServer;
  if (!options || !["auth", "connected"].includes(options.kind))
    throw new Error("Missing isolated test server metadata");
  const workspace = options.workspace ?? process.cwd();
  if (
    options.workspace &&
    workspace !== resolve(fileURLToPath(new URL("..", import.meta.url)))
  )
    throw new Error("Unexpected test workspace");
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
      /^(path|systemroot|windir|comspec|temp|tmp|userprofile|appdata|localappdata|pathext|homedrive|homepath|number_of_processors)$/i.test(
        key,
      ),
    ),
  );
  if (options.kind === "connected") {
    if (process.env.GHUMNE_CONNECTED_AUTH_TEST !== "1")
      throw new Error("Connected test runner required");
    for (const key of [
      "GHUMNE_CONNECTED_AUTH_TEST",
      "GHUMNE_SIGNUP_CONFIGURATION",
      "GHUMNE_RECOVERY_CONFIGURATION",
      "GHUMNE_ACCOUNT_CONFIGURATION",
    ])
      env[key] = process.env[key];
  }
  Object.assign(env, {
    ...options.env,
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    GHUMNE_OFFLINE_AUTH_TEST: "1",
    GHUMNE_TEST_SITE: options.site,
    GHUMNE_TEST_TLS_DIRECTORY: options.tls,
    NEXT_PUBLIC_SUPABASE_URL: "https://enyfguwoqhcprqeuhain.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_INERT_AUTH_UI_ONLY",
  });
  if (options.strictOffline)
    Object.assign(env, {
      GHUMNE_STRICT_LOOPBACK: "1",
      GHUMNE_TEST_EXPECTED_APP_ROOT: resolve(workspace, options.site),
      GHUMNE_OFFLINE_VERIFICATION: "1",
      GHUMNE_OFFLINE_PORTS:
        options.kind === "connected" ? "3132,3133,3134,3135" : "3126,3127",
    });
  return startLocalTestServer({
    cwd: workspace,
    script: resolve(
      workspace,
      options.kind === "connected"
        ? "scripts/serve-v3-connected-auth.mjs"
        : "scripts/serve-auth-test.mjs",
    ),
    env,
    ports:
      options.kind === "connected"
        ? [3133, 3134, 3132, 3135]
        : options.strictOffline
          ? [3126, 3127]
          : [3126],
    preload: pathToFileURL(
      resolve(
        workspace,
        options.strictOffline
          ? "scripts/lib/offline-server-network.mjs"
          : options.kind === "connected"
            ? "scripts/lib/connected-auth-network.mjs"
            : "scripts/lib/block-auth-test-network.mjs",
      ),
    ).href,
    receipt: resolve(
      config.outputDir ?? config.projects[0].outputDir,
      "../server-lifecycle.jsonl",
    ),
  });
}
