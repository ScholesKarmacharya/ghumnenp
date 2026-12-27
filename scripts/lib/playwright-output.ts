import { existsSync, lstatSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

// Playwright recursively cleans outputDir before globalSetup. Validate while
// loading the config, never in setup after cleanup has already happened.
export function testOutputDir(path: string, root = process.cwd()) {
  const absolute = resolve(root, path);
  const parts = relative(root, absolute).split(sep);
  if (
    parts.length !== 3 ||
    parts[0] !== "test-results" ||
    !/^(?:auth-turn4[a-z0-9-]+|auth-browser|playwright-(?:marketplace|homepage|production|feedback)|test-infrastructure-[a-z0-9-]+)$/.test(
      parts[1] ?? "",
    ) ||
    !["browser", "connected"].includes(parts[2] ?? "") ||
    isAbsolute(relative(root, absolute))
  )
    throw new Error(
      "Unsafe Playwright output directory: use a dedicated suite browser/connected leaf",
    );
  let current = resolve(root);
  for (const part of parts) {
    current = resolve(current, part);
    if (existsSync(current) && lstatSync(current).isSymbolicLink())
      throw new Error("Playwright output must not traverse a link");
  }
  return absolute;
}
