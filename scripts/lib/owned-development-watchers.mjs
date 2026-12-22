// Local test process only. Next 16's Webpack custom-server close() leaves
// native fs.watch handles open on Windows. Track only handles created here;
// never enumerate or close another process's resources or change Next files.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
export function ownDevelopmentWatchers() {
  if (
    process.env.GHUMNE_V3_DEVELOPMENT !== "1" ||
    process.env.GHUMNE_OFFLINE_VERIFICATION !== "1"
  )
    throw new Error("Explicit offline development test scope required");
  const nativeWatch = fs.watch;
  const owned = new Set();
  let closing = false;
  fs.watch = function (...args) {
    if (closing)
      throw new Error("Development watcher created after cleanup began");
    const watcher = nativeWatch.apply(this, args);
    owned.add(watcher);
    watcher.once("close", () => owned.delete(watcher));
    return watcher;
  };
  syncBuiltinESMExports();
  return async function closeOwnedWatchers() {
    closing = true;
    const count = owned.size;
    await Promise.all(
      [...owned].map(
        (watcher) =>
          new Promise((resolve) => {
            watcher.once("close", resolve);
            watcher.close();
          }),
      ),
    );
    if (owned.size) throw new Error("Owned filesystem watchers remain open");
    // Retain the closed-scope guard until natural process exit; late framework
    // work must fail rather than create an untracked watcher.
    return { closedWatchers: count, remainingWatchers: owned.size };
  };
}
