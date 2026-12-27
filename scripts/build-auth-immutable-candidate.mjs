// Local construction/verification only. No provider, credentials, Git writes or deployment.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { finished } from "node:stream/promises";
import {
  hash,
  safeFile,
  verifyEntries,
  readSealedCandidate,
} from "./lib/offline-verification-input.mjs";

const workspace = process.cwd(),
  [mode, first, second, evidenceRoot] = process.argv.slice(2);
const req = createRequire(import.meta.url);
const sort = (rows) =>
  rows.toSorted((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
if (mode === "verify") {
  if (process.argv.length !== 5)
    throw Error("Explicit candidate root and seal required");
  const packet = readSealedCandidate(first, second, workspace);
  console.log(
    JSON.stringify({
      candidate: packet.root,
      pass: true,
      applicationFiles: packet.application.buildInputs.length,
      verificationFiles: packet.offline.inputs.length,
    }),
  );
} else if (mode === "create") {
  if (
    process.argv.length !== 6 ||
    !path.isAbsolute(evidenceRoot) ||
    !/^build\/auth-immutable-task-[a-f0-9-]{36}$/.test(
      path.relative(workspace, evidenceRoot).replaceAll("\\", "/"),
    )
  )
    throw Error("Explicit manifest hashes and fresh task evidence required");
  const appBytes = fs.readFileSync("AUTH_RELEASE_CANDIDATE_MANIFEST.json"),
    offlineBytes = fs.readFileSync(
      "AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json",
    );
  if (hash(appBytes) !== first || hash(offlineBytes) !== second)
    throw Error("Reviewed input hash mismatch");
  const application = JSON.parse(appBytes),
    offline = JSON.parse(offlineBytes);
  if (
    application.buildInputs.length !== 138 ||
    offline.inputs.length !== 139 ||
    offline.applicationManifestSha256 !== first
  )
    throw Error("Reviewed scope mismatch");
  verifyEntries(workspace, application.buildInputs);
  verifyEntries(workspace, offline.inputs);
  const appPaths = new Set(application.buildInputs.map((e) => e.path));
  if (appPaths.size !== 138 || !appPaths.has("public/images/ghumnelogo.png"))
    throw Error("Logo closure missing");
  const ts = req(path.join(workspace, "node_modules/typescript"));
  const edges = [];
  function target(from, spec) {
    if (!spec.startsWith(".") && !spec.startsWith("@/")) return;
    const logical = spec.startsWith("@/")
      ? "src/" + spec.slice(2)
      : path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
    const found = [
      logical,
      ...[
        ".ts",
        ".tsx",
        ".mjs",
        ".css",
        ".webp",
        ".png",
        "/index.ts",
        "/index.tsx",
      ].map((s) => logical + s),
    ].find((p) => appPaths.has(p));
    if (!found)
      throw Error("Unreviewed runtime dependency: " + from + " -> " + spec);
    edges.push({ from, to: found });
  }
  for (const row of application.buildInputs) {
    if (
      /^(?:src\/tests\/|src\/components\/dev\/|src\/app\/\(development\)\/|scripts\/|supabase\/)/.test(
        row.path,
      )
    )
      throw Error("Non-application input");
    if (!/\.(?:ts|tsx|mjs|json|css)$/.test(row.path)) continue;
    const text = fs.readFileSync(row.path, "utf8");
    if (
      /INERT_PRIVATE_|INERT_REFRESH_|demo-agency-|sb_secret_[A-Za-z0-9_-]+|-----BEGIN .*PRIVATE KEY-----/.test(
        text,
      )
    )
      throw Error("Excluded source marker");
    if (!/\.[jt]sx?$/.test(row.path)) continue;
    const ast = ts.createSourceFile(
      row.path,
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(n) {
      if (
        (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
        n.moduleSpecifier &&
        ts.isStringLiteral(n.moduleSpecifier)
      )
        target(row.path, n.moduleSpecifier.text);
      if (
        ts.isStringLiteralLike(n) &&
        n.text.startsWith("/images/") &&
        !appPaths.has("public" + n.text)
      )
        throw Error("Missing public image dependency");
      ts.forEachChild(n, visit);
    }
    visit(ast);
  }
  const id = "ghumne-auth-20261104-" + first.slice(0, 12) + "-" + randomUUID();
  const candidate = path.join(workspace, "build/auth-immutable-candidates", id),
    verification = path.join(
      workspace,
      "build/auth-immutable-verification",
      id,
    );
  if (fs.existsSync(candidate) || fs.existsSync(verification))
    throw Error("Fresh immutable directories required");
  const dependencies = [];
  function inventory(dir, rel = "") {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!rel && [".vite", ".vite-temp", ".cache"].includes(e.name)) continue;
      const file = path.join(dir, e.name),
        logical = rel + e.name;
      if (e.isSymbolicLink()) throw Error("Linked dependency");
      if (e.isDirectory()) inventory(file, logical + "/");
      else
        dependencies.push({
          path: logical,
          sha256: hash(fs.readFileSync(file)),
        });
    }
  }
  inventory(path.join(workspace, "node_modules"));
  function write(root, name, bytes) {
    const dest = path.join(root, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, bytes, { flag: "wx" });
  }
  function copy(root, prefix, rows) {
    for (const row of rows)
      write(
        root,
        prefix + row.path,
        fs.readFileSync(safeFile(workspace, row.path)),
      );
  }
  const toolchain = {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    next: req(path.join(workspace, "node_modules/next/package.json")).version,
    typescript: ts.version,
    playwright: req(
      path.join(workspace, "node_modules/@playwright/test/package.json"),
    ).version,
    packageLockSha256: hash(fs.readFileSync("package-lock.json")),
  };
  copy(verification, "inputs/", offline.inputs);
  write(
    verification,
    "AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json",
    offlineBytes,
  );
  write(
    verification,
    "dependencies.json",
    JSON.stringify(sort(dependencies), null, 2) + "\n",
  );
  write(
    verification,
    "provenance.json",
    JSON.stringify(
      {
        id,
        verificationOnly: true,
        applicationManifestSha256: first,
        toolchain,
        network:
          "Finite loopback-only guards; no hosted SQL execution; no application-response replacement in connected suite",
      },
      null,
      2,
    ) + "\n",
  );
  function seal(root) {
    const entries = [];
    function walk(dir, rel = "") {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const name = rel + e.name,
          file = path.join(dir, e.name);
        if (e.isDirectory()) walk(file, name + "/");
        else entries.push({ path: name, sha256: hash(fs.readFileSync(file)) });
      }
    }
    walk(root);
    const sums =
      sort(entries)
        .map((e) => e.sha256 + "  " + e.path)
        .join("\n") + "\n";
    write(root, "SHA256SUMS", sums);
    entries.push({ path: "SHA256SUMS", sha256: hash(Buffer.from(sums)) });
    const bytes = Buffer.from(
      JSON.stringify(
        { kind: "ghumne-read-only-packet-v1", id, files: sort(entries) },
        null,
        2,
      ) + "\n",
    );
    write(root, "seal.json", bytes);
    return hash(bytes);
  }
  const verificationSeal = seal(verification);
  copy(candidate, "source/", application.buildInputs);
  write(candidate, "AUTH_RELEASE_CANDIDATE_MANIFEST.json", appBytes);
  const delivery = application.uploadAllowlist.find(
    (e) => e.path === ".vercelignore",
  );
  if (
    !delivery ||
    hash(fs.readFileSync(safeFile(workspace, delivery.path))) !==
      delivery.sha256
  )
    throw Error("Delivery policy drift");
  write(candidate, "delivery/.vercelignore", fs.readFileSync(delivery.path));
  const provenance = {
    id,
    officialCandidate: true,
    constructedAt: new Date().toISOString(),
    applicationManifestSha256: first,
    verificationManifestSha256: second,
    verificationSealSha256: verificationSeal,
    baseCommit: application.gitBase,
    frozenCommit: application.frozenCommit,
    toolchain,
    sourceFiles: 138,
    dependencyFiles: dependencies.length,
    importEdges: edges,
    hostedVerified: false,
    deploymentAuthorized: false,
    immutability:
      "SHA-256 content-addressed packets and deterministic archive; NTFS read-only/deny-write seal, reversible deliberately by owner/admin",
  };
  write(
    candidate,
    "provenance.json",
    JSON.stringify(provenance, null, 2) + "\n",
  );
  write(
    candidate,
    "REPRODUCE.md",
    `# ${id}\n\nApplication source: exactly 138 files under source/. Source is never a build/output directory. Delivery policy is separate. Verification fixtures/SQL/inert credentials live only in the separate sealed verification packet.\n\nFrom the original workspace, verify using the copied verification tool:\n\n    node build/auth-immutable-verification/${id}/inputs/scripts/build-auth-immutable-candidate.mjs verify <absolute-candidate-root> <seal-sha256-from-construction-receipt>\n\nThen set GHUMNE_SEALED_CANDIDATE_ROOT, GHUMNE_CANDIDATE_SEAL_SHA256 and GHUMNE_REVIEWED_APP_MANIFEST_SHA256=${first}; run the copied verification inputs/scripts/prepare-auth-offline-simulation.mjs stage. Stage never reads broad-worktree application/test files. Installed dependencies must match every sealed dependencies.json hash or staging stops; no package fetch/install is performed. Run the returned staged runner with its absolute simulation.json and build, static, unit, connected, browser, touch, history-repeat, verify, in that order, stopping on failure. A separate fresh stage/build/diagnostic avoids reusing connected TLS. All outputs are fresh disposable roots; never write inside either sealed packet.\n\nThe deterministic ZIP is constructed with lexically sorted files, fixed UTC 2000-01-01 timestamps, mode 0444 and the pinned installed yazl implementation. Candidate source/checksum/seal bytes are the reproducibility anchors; builds are not promised byte-identical across toolchains. No Git publication, hosted test or deployment is authorized. Never import mock runtime settings into Production.\n`,
  );
  const candidateSeal = seal(candidate);
  // ZIP's DOS timestamp encoding uses local date getters. Pin only this
  // process to UTC so reproducing the archive does not depend on host zone.
  process.env.TZ = "UTC";
  const { yazl } = req(
    path.join(workspace, "node_modules/playwright-core/lib/utilsBundle.js"),
  );
  const zip = new yazl.ZipFile(),
    archive = candidate + ".zip",
    stream = fs.createWriteStream(archive, { flags: "wx" });
  zip.outputStream.pipe(stream);
  const files = JSON.parse(fs.readFileSync(path.join(candidate, "seal.json")))
    .files.map((e) => e.path)
    .concat("seal.json")
    .sort();
  for (const name of files)
    zip.addBuffer(fs.readFileSync(safeFile(candidate, name)), name, {
      mtime: new Date("2000-01-01T00:00:00.000Z"),
      mode: 0o100444,
      compressionLevel: 9,
    });
  zip.end();
  await finished(stream);
  const archiveSha256 = hash(fs.readFileSync(archive));
  fs.writeFileSync(
    archive + ".sha256",
    archiveSha256 + "  " + path.basename(archive) + "\n",
    { flag: "wx" },
  );
  for (const [packet, sealHash, extra] of [
    [verification, verificationSeal, []],
    [candidate, candidateSeal, ["-ArchiveSha256", archiveSha256]],
  ]) {
    const r = spawnSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        path.join(workspace, "scripts/Seal-GhumneAuthCandidate.ps1"),
        "-PacketRoot",
        packet,
        "-ExpectedSealSha256",
        sealHash,
        ...extra,
      ],
      { encoding: "utf8", windowsHide: true, shell: false },
    );
    fs.writeFileSync(
      path.join(
        evidenceRoot,
        path.basename(path.dirname(packet)) + "-seal.log",
      ),
      (r.stdout ?? "") + (r.stderr ?? ""),
      { flag: "wx" },
    );
    if (r.status !== 0)
      throw Error("Read-only ACL seal failed; preserve packet, do not retry");
  }
  readSealedCandidate(candidate, candidateSeal, workspace);
  const result = {
    id,
    candidateRoot: candidate,
    verificationRoot: verification,
    archive,
    archiveSha256,
    candidateSealSha256: candidateSeal,
    verificationSealSha256: verificationSeal,
    applicationManifestSha256: first,
    verificationManifestSha256: second,
    applicationFiles: 138,
    verificationFiles: 139,
    toolchain,
    dependencyFiles: dependencies.length,
    officialCandidate: true,
    hostedWrites: 0,
  };
  fs.writeFileSync(
    path.join(evidenceRoot, "candidate-construction.json"),
    JSON.stringify(result, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(JSON.stringify(result));
} else throw Error("Choose create or verify explicitly");
