import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

export const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const slash = (value) => value.replaceAll("\\", "/");
export function safeFile(root, relative) {
  if (
    typeof relative !== "string" ||
    relative.includes("\\") ||
    path.isAbsolute(relative) ||
    relative
      .split("/")
      .some((part) => !part || part === "." || part === "..") ||
    /(^|\/)(?:\.env[^/]*|\.git|\.vercel|node_modules)(\/|$)/.test(relative) ||
    /\.(?:pem|key|pfx|p12|dpapi|dump)$/i.test(relative)
  )
    throw Error("Unsafe verification path");
  let current = root;
  for (const part of relative.split("/")) {
    current = path.join(current, part);
    if (!fs.existsSync(current) || fs.lstatSync(current).isSymbolicLink())
      throw Error("Missing or linked verification input: " + relative);
  }
  if (!fs.lstatSync(current).isFile()) throw Error("Input must be a file");
  return current;
}
export function verifyEntries(root, entries) {
  const seen = new Set();
  for (const entry of entries) {
    if (seen.has(entry.path.toLowerCase())) throw Error("Duplicate input");
    seen.add(entry.path.toLowerCase());
    if (!/^[a-f0-9]{64}$/.test(entry.sha256)) throw Error("Missing hash pin");
    if (hash(fs.readFileSync(safeFile(root, entry.path))) !== entry.sha256)
      throw Error("Input drift: " + entry.path);
  }
}
// Content-addressed, read-only packets. Not a provider credential or RLS bypass.
export function verifySealedPacket(root, expectedSeal) {
  if (!path.isAbsolute(root) || fs.lstatSync(root).isSymbolicLink())
    throw Error("Explicit unlinked packet root required");
  const sealFile = safeFile(root, "seal.json");
  const bytes = fs.readFileSync(sealFile);
  if (
    !/^[a-f0-9]{64}$/.test(expectedSeal ?? "") ||
    hash(bytes) !== expectedSeal
  )
    throw Error("Packet seal hash mismatch");
  const seal = JSON.parse(bytes);
  if (seal.kind !== "ghumne-read-only-packet-v1" || !seal.files?.length)
    throw Error("Invalid packet seal");
  verifyEntries(root, seal.files);
  const actual = [];
  function walk(dir, prefix = "") {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix + item.name,
        absolute = path.join(dir, item.name);
      if (item.isSymbolicLink()) throw Error("Linked packet input");
      if (item.isDirectory()) walk(absolute, rel + "/");
      else {
        if (fs.statSync(absolute).mode & 0o222)
          throw Error("Writable packet input");
        actual.push(rel);
      }
    }
  }
  walk(root);
  const expected = [...seal.files.map((e) => e.path), "seal.json"].sort();
  if (JSON.stringify(actual.sort()) !== JSON.stringify(expected))
    throw Error("Unlisted packet input");
  return seal;
}
export function readSealedCandidate(root, expectedSeal, workspace) {
  const rel = slash(path.relative(workspace, root));
  if (
    !/^build\/auth-immutable-candidates\/ghumne-auth-\d{8}-[a-f0-9]{12}-[a-f0-9-]{36}$/.test(
      rel,
    )
  )
    throw Error("Unexpected immutable candidate root");
  let current = workspace;
  for (const part of rel.split("/")) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink())
      throw Error("Linked candidate root");
  }
  verifySealedPacket(root, expectedSeal);
  const provenance = JSON.parse(
    fs.readFileSync(safeFile(root, "provenance.json")),
  );
  const verificationRoot = path.join(
    workspace,
    "build/auth-immutable-verification",
    path.basename(root),
  );
  current = workspace;
  for (const part of path
    .relative(workspace, verificationRoot)
    .split(path.sep)) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink())
      throw Error("Linked verification packet");
  }
  verifySealedPacket(verificationRoot, provenance.verificationSealSha256);
  const appBytes = fs.readFileSync(
    safeFile(root, "AUTH_RELEASE_CANDIDATE_MANIFEST.json"),
  );
  const offlineBytes = fs.readFileSync(
    safeFile(
      verificationRoot,
      "AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json",
    ),
  );
  const application = JSON.parse(appBytes),
    offline = JSON.parse(offlineBytes);
  if (
    hash(appBytes) !== offline.applicationManifestSha256 ||
    hash(appBytes) !== provenance.applicationManifestSha256 ||
    hash(offlineBytes) !== provenance.verificationManifestSha256 ||
    application.buildInputs.length !== 138 ||
    offline.inputs.length !== 139
  )
    throw Error("Candidate packet binding mismatch");
  const appSource = path.join(root, "source"),
    verificationSource = path.join(verificationRoot, "inputs");
  verifyEntries(appSource, application.buildInputs);
  verifyEntries(verificationSource, offline.inputs);
  return {
    root,
    verificationRoot,
    appBytes,
    offlineBytes,
    application,
    offline,
    appSource,
    verificationSource,
    dependencyFiles: JSON.parse(
      fs.readFileSync(safeFile(verificationRoot, "dependencies.json")),
    ),
    sealSha256: expectedSeal,
    verificationSealSha256: provenance.verificationSealSha256,
  };
}
export function simulationInputs() {
  const root = process.env.GHUMNE_OFFLINE_VERIFICATION_ROOT;
  const app = process.env.GHUMNE_OFFLINE_APPLICATION_ROOT;
  if (!root || !app || !path.isAbsolute(root) || !path.isAbsolute(app))
    throw Error("Explicit application and verification roots required");
  if (
    !/^test-results\/auth-turn4hc3[12345]-[a-f0-9-]{36}\/verification$/.test(
      slash(path.relative(process.env.GHUMNE_OFFLINE_WORKSPACE ?? "", root)),
    ) ||
    !/^test-results\/auth-turn4hc2-[a-f0-9-]{36}\/site$/.test(
      slash(path.relative(root, app)),
    )
  )
    throw Error("Unexpected disposable roots");
  const manifestPath = path.join(
    root,
    "AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json",
  );
  const bytes = fs.readFileSync(manifestPath);
  if (hash(bytes) !== process.env.GHUMNE_OFFLINE_MANIFEST_SHA256)
    throw Error("Offline manifest hash mismatch");
  const manifest = JSON.parse(bytes);
  const appManifestBytes = fs.readFileSync(
    path.join(root, "AUTH_RELEASE_CANDIDATE_MANIFEST.json"),
  );
  if (hash(appManifestBytes) !== manifest.applicationManifestSha256)
    throw Error("Application manifest changed");
  const application = JSON.parse(appManifestBytes);
  if (application.buildInputs.length !== 138)
    throw Error("Application scope changed");
  verifyEntries(app, application.buildInputs);
  verifyEntries(root, manifest.inputs);
  // Static-read mirrors are hardlinks only within this disposable tree. The
  // source checkout is copied, never linked. Unit imports resolve to app below.
  for (const entry of application.buildInputs) {
    const a = fs.statSync(safeFile(app, entry.path));
    const b = fs.statSync(safeFile(root, entry.path));
    if (a.ino !== b.ino || a.dev !== b.dev)
      throw Error("Application reference is not the isolated physical source");
  }
  return { root, app, manifest, application };
}
