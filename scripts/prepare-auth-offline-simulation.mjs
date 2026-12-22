// Local-only inventory/staging. No npm install, Git writes or hosted client.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import ts from "typescript";
import { format } from "prettier";
import {
  hash,
  safeFile,
  verifyEntries,
  readSealedCandidate,
} from "./lib/offline-verification-input.mjs";

const workspace = process.cwd();
const mode = process.argv[2];
if (!["inventory", "stage"].includes(mode) || process.argv.length !== 3)
  throw Error("Choose inventory or stage explicitly");
const appManifestName = "AUTH_RELEASE_CANDIDATE_MANIFEST.json";
const sealedRoot = process.env.GHUMNE_SEALED_CANDIDATE_ROOT;
const sealed = sealedRoot
  ? readSealedCandidate(
      sealedRoot,
      process.env.GHUMNE_CANDIDATE_SEAL_SHA256,
      workspace,
    )
  : null;
if ((mode === "stage" && !sealed) || (mode === "inventory" && sealed))
  throw Error(
    "Stage requires the sealed candidate; inventory requires reviewed working inputs",
  );
const appBytes = sealed?.appBytes ?? fs.readFileSync(appManifestName);
const approvedAppHash = process.env.GHUMNE_REVIEWED_APP_MANIFEST_SHA256;
if (
  !/^[a-f0-9]{64}$/.test(approvedAppHash ?? "") ||
  hash(appBytes) !== approvedAppHash
)
  throw Error("Application manifest changed");
const application = JSON.parse(appBytes);
verifyEntries(sealed?.appSource ?? workspace, application.buildInputs);
if (application.buildInputs.length !== 138)
  throw Error("Application scope changed");
const appPaths = new Set(application.buildInputs.map((e) => e.path));
const name = "AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json";
function collectManifest() {
  const unitFiles = fs
    .readdirSync("src/tests/unit")
    .filter((n) => n.endsWith(".test.ts"))
    .sort()
    .map((n) => "src/tests/unit/" + n);
  if (unitFiles.length !== 31)
    throw Error("Expected the reviewed 31 unit files");
  const reasons = new Map();
  const edges = [];
  const queue = [];
  function admit(p, reason) {
    if (appPaths.has(p)) return;
    safeFile(workspace, p);
    if (/^(?:build|test-results)\//.test(p))
      throw Error("Historical artifacts cannot be inputs");
    if (!reasons.has(p)) {
      reasons.set(p, []);
      queue.push(p);
    }
    if (!reasons.get(p).includes(reason)) reasons.get(p).push(reason);
  }
  for (const row of application.verificationInputs)
    admit(row.path, "Previously pinned verification input");
  for (const p of unitFiles) admit(p, "Full existing 31-file unit suite");
  for (const p of [
    "vitest.config.mts",
    "vitest.auth-offline.config.mts",
    "playwright.auth-offline.config.ts",
    "scripts/prepare-auth-offline-simulation.mjs",
    "scripts/run-auth-offline-simulation.mjs",
    "scripts/diagnose-auth-loopback.mjs",
    "scripts/build-auth-immutable-candidate.mjs",
    "scripts/Seal-GhumneAuthCandidate.ps1",
    "src/tests/e2e/branding.spec.ts",
    "scripts/lib/offline-server-network.mjs",
    "scripts/lib/offline-verification-input.mjs",
    "scripts/lib/offline-verification-input.d.mts",
    "scripts/lib/offline-verification-network.mjs",
    "eslint.config.mjs",
    ".prettierignore",
    ".prettierrc.json",
    ".gitignore",
    "scripts/check-supabase.mjs",
    "scripts/ghumne-auth-api.mjs",
    "scripts/Invoke-GhumneAuthApi.ps1",
    "supabase/auth-api/reviewed-identity.json",
    "supabase/auth-api/settings.example.json",
    "supabase/auth-api/dashboard-findings.json",
    "supabase/plans/001-native-ledger-after-apply.sql",
    "supabase/validation/identity-001-rollback.sql",
    "supabase/validation/identity-001-fixture-only-rollback.sql",
  ])
    admit(
      p,
      "Explicit offline configuration/tool/static-reference prerequisite",
    );
  for (const directory of [
    "supabase/migrations",
    "supabase/tests",
    "supabase/preflight",
  ])
    for (const n of fs
      .readdirSync(directory)
      .filter((n) => n.endsWith(".sql"))
      .sort())
      admit(
        directory + "/" + n,
        "Existing tests enumerate all SQL in " +
          directory +
          " for local parsing only",
      );
  for (const row of application.templateReferences)
    admit(
      row.path,
      "Existing Auth template assertion; static local reference only",
    );
  function localTarget(from, spec) {
    if (!spec.startsWith("@/") && !spec.startsWith(".")) return null;
    const logical = spec.startsWith("@/")
      ? "src/" + spec.slice(2)
      : path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
    for (const p of [
      logical,
      ...[
        ".ts",
        ".tsx",
        ".mts",
        ".mjs",
        ".js",
        ".json",
        ".css",
        "/index.ts",
        "/index.tsx",
      ].map((s) => logical + s),
    ])
      if (fs.existsSync(p) && fs.lstatSync(p).isFile()) return p;
    throw Error("Unresolved dependency: " + from + " -> " + spec);
  }
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (!/\.[cm]?[jt]sx?$/.test(p)) continue;
    const source = fs.readFileSync(p, "utf8");
    const ast = ts.createSourceFile(p, source, ts.ScriptTarget.Latest, true);
    function visit(n) {
      let spec;
      if (
        (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
        n.moduleSpecifier &&
        ts.isStringLiteral(n.moduleSpecifier)
      )
        spec = n.moduleSpecifier.text;
      if (
        ts.isCallExpression(n) &&
        (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(n.expression) && n.expression.text === "require")) &&
        n.arguments[0] &&
        ts.isStringLiteral(n.arguments[0])
      )
        spec = n.arguments[0].text;
      if (spec) {
        const to = localTarget(p, spec);
        if (to) {
          edges.push({ from: p, specifier: spec, to });
          admit(to, "Import from " + p);
        }
      }
      if (ts.isStringLiteralLike(n)) {
        const value = n.text;
        if (
          /^(?:src\/|scripts\/|supabase\/)/.test(value) &&
          !/[?*${}]/.test(value) &&
          fs.existsSync(value) &&
          fs.lstatSync(value).isFile()
        )
          admit(value, "Existing literal file reference from " + p);
      }
      ts.forEachChild(n, visit);
    }
    visit(ast);
  }
  const inputs = [...reasons]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, why]) => {
      const bytes = fs.readFileSync(p);
      const category = p.endsWith(".sql")
        ? "SQL reference"
        : /(?:components\/dev|tests\/fixtures)/.test(p)
          ? "Test-only fixture"
          : "Offline verification input";
      const text = /\.(?:[cm]?[jt]sx?|json|sql|ps1|html)$/.test(p)
        ? bytes.toString("utf8")
        : "";
      const reviewedInert = p.startsWith("src/tests/unit/")
        ? text.replace(
            /sb_secret_(?:private-fixture|sensitive-fixture|inert-fixture|INERT_ONLY|INERT|UNIT_TEST_ONLY)(?=["'])/g,
            "REVIEWED_INERT_NEGATIVE_TEST",
          )
        : text;
      // Pattern checks supplement individual source review, not a proof all data is synthetic.
      if (
        /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sb_secret_[A-Za-z0-9_-]{15,}|postgres(?:ql)?:\/\/[^\s]+:[^\s]+@/.test(
          reviewedInert,
        )
      )
        throw Error("Unsafe credential pattern in test input: " + p);
      return {
        path: p,
        sha256: hash(bytes),
        bytes: bytes.length,
        classification: category,
        reasons: why,
        execution:
          p === "scripts/Seal-GhumneAuthCandidate.ps1"
            ? "Local ACL seal for newly constructed packets only; no hosted operation"
            : p.endsWith(".sql") || p.endsWith(".ps1")
              ? "read-as-text-only; no database/shell execution"
              : p === "scripts/ghumne-auth-api.mjs"
                ? "Node plan argument only; network/child guarded"
                : "offline test/tool or inert imported dependency",
      };
    });
  const manifest = {
    schemaVersion: 1,
    localOnly: true,
    disposableOnly: true,
    officialCandidate: false,
    applicationManifestSha256: hash(appBytes),
    applicationBuildInputCount: 138,
    unitFiles,
    inputs,
    applicationReferences: application.buildInputs.map(({ path, sha256 }) => ({
      path,
      sha256,
      classification: "Application build input",
      binding:
        "hardlink in verification for static reads; module resolution to isolated application root",
    })),
    importEdges: edges,
    excluded: [
      "private environment/link metadata",
      "backups, certificates and credentials",
      "historical test evidence",
      "development preview routes",
      "hosted SQL execution",
      "non-plan hosted harness commands",
      "all unenumerated source",
    ],
    generated: [
      "owned simulation metadata",
      "local dependency copies",
      "build/type caches",
      "loopback-only ephemeral test TLS",
      "fresh guarded browser/connected outputs",
    ],
    security: {
      network:
        "Finite role-specific loopback ports only; unit-owned allocated listeners registered per process; external sockets/DNS/UDP denied, including inherited Node children; all Chromium traffic uses an exact-target proxy",
      childProcesses:
        "unit workers permit Node only; dual-use harness restricted to plan",
      sql: "parsing/text only",
      personalData:
        "synthetic example.invalid accounts; catalog/settings references contain no user records",
    },
  };
  return manifest;
}
const manifest = sealed?.offline ?? collectManifest();
if (mode === "inventory") {
  fs.writeFileSync(
    name,
    await format(JSON.stringify(manifest), { parser: "json" }),
  );
  console.log(
    JSON.stringify({
      inventory: name,
      sha256: hash(fs.readFileSync(name)),
      inputs: manifest.inputs.length,
      unitFiles: manifest.unitFiles.length,
      categories: Object.fromEntries(
        [...new Set(manifest.inputs.map((e) => e.classification))].map((c) => [
          c,
          manifest.inputs.filter((e) => e.classification === c).length,
        ]),
      ),
    }),
  );
} else {
  const pinned = sealed.offline;
  if (JSON.stringify(pinned) !== JSON.stringify(manifest))
    throw Error("Inventory drift; review before staging");
  verifyEntries(sealed.verificationSource, pinned.inputs);
  const id = randomUUID(),
    appId = randomUUID();
  const container = `test-results/auth-turn4hc35-${id}`;
  const verification = path.resolve(container, "verification");
  const site = `test-results/auth-turn4hc2-${appId}/site`;
  const app = path.resolve(verification, site);
  if (fs.existsSync(path.resolve(container)))
    throw Error("Fresh simulation directory required");
  fs.mkdirSync(app, { recursive: true });
  const copied = [];
  function copy(row, targetRoot) {
    const dst = path.join(targetRoot, row.path);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(
      dst,
      fs.readFileSync(
        safeFile(
          targetRoot === app ? sealed.appSource : sealed.verificationSource,
          row.path,
        ),
      ),
      {
        flag: "wx",
      },
    );
    copied.push({
      root: targetRoot === app ? "application" : "verification",
      path: row.path,
      sha256: hash(fs.readFileSync(dst)),
    });
  }
  for (const row of application.buildInputs) copy(row, app);
  for (const row of pinned.inputs) copy(row, verification);
  for (const row of application.buildInputs) {
    const dst = path.join(verification, row.path);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.linkSync(path.join(app, row.path), dst);
  }
  fs.writeFileSync(path.join(verification, appManifestName), appBytes, {
    flag: "wx",
  });
  fs.writeFileSync(path.join(verification, name), sealed.offlineBytes, {
    flag: "wx",
  });
  // Dependencies are copied locally, never installed/fetched and never taken
  // from the frozen release. No original node_modules link/fallback is used.
  const dependencyFiles = [];
  const excludedDependencyCaches = [];
  function copyDeps(from, to, relative = "") {
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
      const src = path.join(from, e.name),
        dst = path.join(to, e.name),
        rel = relative ? relative + "/" + e.name : e.name;
      if (!relative && [".vite", ".vite-temp", ".cache"].includes(e.name)) {
        excludedDependencyCaches.push({
          path: rel,
          reason: "Generated dependency cache/evidence, never simulation input",
        });
        continue;
      }
      if (e.isSymbolicLink())
        throw Error("Unexpected installed dependency link");
      if (e.isDirectory()) copyDeps(src, dst, rel);
      else {
        fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL);
        dependencyFiles.push({ path: rel, sha256: hash(fs.readFileSync(dst)) });
      }
    }
  }
  copyDeps(
    path.resolve("node_modules"),
    path.join(verification, "node_modules"),
  );
  const sorted = (rows) =>
    rows.toSorted((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  if (
    JSON.stringify(sorted(dependencyFiles)) !==
    JSON.stringify(sorted(sealed.dependencyFiles))
  )
    throw Error("Installed dependencies differ from sealed provenance");
  // An internal dependency junction is not a source escape; both targets are
  // inside this disposable tree and no source-input path traverses it.
  fs.symlinkSync(
    path.join(verification, "node_modules"),
    path.join(app, "node_modules"),
    "junction",
  );
  const evidence = path.resolve(
    "build/auth-immutable-validation/simulation-" + id,
  );
  fs.mkdirSync(path.dirname(evidence), { recursive: true });
  fs.mkdirSync(evidence, { recursive: false });
  fs.writeFileSync(
    path.join(evidence, "copied-inputs.json"),
    JSON.stringify(copied, null, 2) + "\n",
    { flag: "wx" },
  );
  fs.writeFileSync(
    path.join(evidence, "dependencies.json"),
    JSON.stringify(dependencyFiles, null, 2) + "\n",
    { flag: "wx" },
  );
  fs.writeFileSync(
    path.join(evidence, "excluded-dependency-caches.json"),
    JSON.stringify(excludedDependencyCaches, null, 2) + "\n",
    { flag: "wx" },
  );
  const record = {
    disposable: true,
    officialCandidate: false,
    id,
    container: path.resolve(container),
    verification,
    app,
    site,
    evidence,
    applicationManifestSha256: hash(appBytes),
    verificationManifestSha256: hash(sealed.offlineBytes),
    candidate: {
      root: sealed.root,
      sealSha256: sealed.sealSha256,
      verificationSealSha256: sealed.verificationSealSha256,
    },
    sourceWorkspace: workspace,
    copiedInputs: copied.length,
    dependencyFiles: dependencyFiles.length,
  };
  fs.writeFileSync(
    path.join(container, "simulation.json"),
    JSON.stringify(record, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(JSON.stringify(record));
}
