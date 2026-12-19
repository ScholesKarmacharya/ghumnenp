// Test-only preload. Applied to the isolated Next build/server, never application
// runtime imports or the Playwright browser-control process. No URL/body logging.
import http from "node:http";
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";

if (process.env.GHUMNE_OFFLINE_AUTH_TEST !== "1")
  throw new Error("Offline Auth test opt-in required");
const blocked = () => {
  throw new Error("Offline Auth test blocked outbound HTTP");
};
globalThis.fetch = async () => blocked();
for (const networkModule of [http, https]) {
  networkModule.request = blocked;
  networkModule.get = blocked;
}
syncBuiltinESMExports();
