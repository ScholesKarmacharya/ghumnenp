import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

export type ReleaseInput = { path: string; sha256: string };
export type ReleaseManifest = { schemaVersion: 2; buildInputs: ReleaseInput[] };
export const sha256 = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");

function noLinks(path: string, root: string) {
  let current = root;
  for (const part of relative(root, path).split(sep).filter(Boolean)) {
    current = resolve(current, part);
    if (lstatSync(current).isSymbolicLink())
      throw new Error("Source inputs must not traverse links");
  }
  if (realpathSync(path).toLowerCase() !== resolve(path).toLowerCase())
    throw new Error("Source input resolves outside its stated path");
}

export function validateReleaseInputs(
  source: string | undefined,
  manifest: ReleaseManifest,
  workspace: string,
  compatibility = false,
) {
  if (!source || !isAbsolute(source))
    throw new Error("An explicit absolute source root is required");
  const root = resolve(source),
    boundary = resolve(workspace),
    rel = relative(boundary, root).replaceAll("\\", "/");
  if (
    (root === boundary && !compatibility) ||
    (root !== boundary &&
      !/^test-results\/auth-release-input-[a-f0-9-]{36}\/source$/.test(rel))
  )
    throw new Error("Source root is outside the approved input boundary");
  if (!existsSync(root) || !lstatSync(root).isDirectory())
    throw new Error("Source root is missing");
  noLinks(root, boundary);
  if (manifest.schemaVersion !== 2 || !manifest.buildInputs?.length)
    throw new Error("A resolved version 2 input manifest is required");
  const seen = new Set<string>();
  for (const entry of manifest.buildInputs) {
    const path = entry.path;
    if (
      typeof path !== "string" ||
      !/^[a-f0-9]{64}$/.test(entry.sha256) ||
      path.includes("\\") ||
      /\.(?:pem|key|p12|pfx|dpapi|dump|log|csv)$/i.test(path) ||
      path.split("/").some((p) => !p || p === "." || p === "..") ||
      /(^|\/)(?:\.env[^/]*|\.git|\.vercel|node_modules|test-results|build)(\/|$)/.test(
        path,
      ) ||
      /^(?:src\/tests\/|src\/components\/dev\/|src\/app\/\(development\)\/)/.test(
        path,
      ) ||
      !(
        path.startsWith("src/") ||
        path.startsWith("public/") ||
        [
          "package.json",
          "package-lock.json",
          "tsconfig.json",
          "next.config.ts",
          "postcss.config.mjs",
        ].includes(path)
      ) ||
      seen.has(path.toLowerCase())
    )
      throw new Error("Unsafe or duplicate manifest input");
    seen.add(path.toLowerCase());
    const absolute = resolve(root, path);
    if (!existsSync(absolute) || !lstatSync(absolute).isFile())
      throw new Error("An allowlisted source file is missing");
    noLinks(absolute, boundary);
    if (sha256(readFileSync(absolute)) !== entry.sha256)
      throw new Error("Source hash differs from the pinned manifest");
  }
  return root;
}

export function readReleaseManifest(path: string, expected: string) {
  const bytes = readFileSync(path);
  if (!/^[a-f0-9]{64}$/.test(expected) || sha256(bytes) !== expected)
    throw new Error("Manifest hash differs from the explicit approved input");
  return JSON.parse(bytes.toString("utf8")) as ReleaseManifest;
}

export function validateVerificationInputs(
  source: string,
  inputs: ReleaseInput[],
  workspace: string,
) {
  if (!Array.isArray(inputs) || !inputs.length)
    throw new Error("Pinned verification inputs are required");
  const seen = new Set<string>();
  for (const entry of inputs) {
    if (
      !/^(?:src\/tests\/|scripts\/|playwright[\w.-]*\.config\.ts$)/.test(
        entry.path,
      ) ||
      entry.path.includes("\\") ||
      /(^|\/)(?:\.env[^/]*|\.git|\.vercel)(\/|$)/i.test(entry.path) ||
      !/\.[cm]?[jt]sx?$/.test(entry.path) ||
      entry.path.split("/").some((p) => p === ".." || p === "." || !p) ||
      !/^[a-f0-9]{64}$/.test(entry.sha256) ||
      seen.has(entry.path.toLowerCase())
    )
      throw new Error("Unsafe verification input");
    seen.add(entry.path.toLowerCase());
    const path = resolve(source, entry.path);
    if (!existsSync(path) || !lstatSync(path).isFile())
      throw new Error("A pinned verification file is missing");
    noLinks(path, resolve(workspace));
    if (sha256(readFileSync(path)) !== entry.sha256)
      throw new Error("Verification source hash differs");
  }
}
