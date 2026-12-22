import { cp, mkdir, access } from "node:fs/promises";
import { resolve } from "node:path";

// Local browser-test snapshot only. No .env, .git, release worktrees, SQL,
// credentials or old build output are copied. Leave the owner's dev server alone.
export async function prepareMarketplacePreview() {
  const target = resolve("test-results/marketplace-turn2a/dev-site");
  await mkdir(target, { recursive: true });
  for (const name of [
    "src",
    "public",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "next.config.ts",
    "postcss.config.mjs",
    "next-env.d.ts",
    "AGENTS.md",
  ]) {
    await cp(resolve(name), resolve(target, name), { recursive: true });
  }
  // Resolve packages from the existing parent workspace, without installing or
  // copying node_modules. Turbopack can see that workspace through its lockfile.
  for (const name of [
    ".env",
    ".env.local",
    ".env.development",
    ".env.development.local",
  ]) {
    try {
      await access(resolve(target, name));
    } catch {
      continue;
    }
    throw new Error(
      "Unexpected environment file in isolated marketplace test directory.",
    );
  }
}
