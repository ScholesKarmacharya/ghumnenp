// Local source inventory only. Does not create a release, source export or upload.
import ts from "typescript";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import prettier from "prettier";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const task = JSON.parse(
  readFileSync("build/auth-public-foundation-4hc2/active-task.json"),
);
const prior = JSON.parse(
  readFileSync(task.dir + "/prior-candidate-manifest.json"),
);
const audit = JSON.parse(
  readFileSync("AUTH_RELEASE_COMPATIBILITY_DEPENDENCIES.json"),
);
const graph = new Map();
function visit(path) {
  if (graph.has(path)) return;
  const imports = [];
  graph.set(path, imports);
  if (!/\.(ts|tsx|css|mjs)$/.test(path)) return;
  const ast = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  function scan(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const specifier = node.moduleSpecifier.text;
      if (specifier.startsWith("@/") || specifier.startsWith(".")) {
        const stem = specifier.startsWith("@/")
          ? "src/" + specifier.slice(2)
          : relative(
              process.cwd(),
              resolve(dirname(path), specifier),
            ).replaceAll("\\", "/");
        const target = [
          stem,
          stem + ".ts",
          stem + ".tsx",
          stem + ".json",
          stem + ".mjs",
          stem + "/index.ts",
        ].find(existsSync);
        if (!target) throw Error("Missing local dependency: " + path);
        imports.push(target);
        visit(target);
      }
    }
    ts.forEachChild(node, scan);
  }
  scan(ast);
}
const publicRoots = [
  "src/app/(public)/page.tsx",
  "src/app/(public)/layout.tsx",
  "src/app/(public)/error.tsx",
  "src/app/(public)/loading.tsx",
  "src/app/(public)/packages/page.tsx",
  "src/app/(public)/packages/loading.tsx",
  "src/app/(public)/packages/compare/page.tsx",
  "src/app/(public)/agencies/[agencySlug]/packages/[packageSlug]/page.tsx",
  "src/app/global-error.tsx",
  "src/app/not-found.tsx",
];
for (const path of [...prior.importAnalysis.roots, ...publicRoots]) visit(path);
for (const path of [
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "next.config.ts",
  "postcss.config.mjs",
  "src/app/fonts/plus-jakarta-sans.woff2",
  "src/app/fonts/playfair-display.woff2",
  "src/app/fonts/playfair-display-italic.woff2",
  "src/app/fonts/plusjakartasans-OFL.txt",
  "src/app/fonts/playfairdisplay-OFL.txt",
])
  visit(path);
for (const row of JSON.parse(
  readFileSync("public/images/home/photography.json"),
)) {
  const path = row.file.startsWith("/")
    ? "public" + row.file
    : "public/images/home/" + row.file;
  if (
    !path.startsWith("public/images/home/") ||
    path.includes("..") ||
    !existsSync(path)
  )
    throw Error("Photography registry mismatch");
  visit(path);
}
const base = prior.gitBase;
const inputs = [...graph]
  .map(([path, imports]) => {
    const bytes = readFileSync(path);
    const blob = spawnSync("git", ["show", base + ":" + path], {
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" },
      windowsHide: true,
    });
    return {
      path,
      sha256: hash(bytes),
      bytes: bytes.length,
      imports,
      source: "current-working-source",
      baseSha256: blob.status === 0 ? hash(blob.stdout) : null,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));
const reasons = {
  "src/app/(public)/packages/page.tsx":
    "Existing canonical search route, also Auth confirmation destination",
  "src/components/packages/search-page.tsx":
    "Existing unavailable/invalid/error/results UI and planner fallback",
  "src/features/packages/contracts.ts":
    "Shared types and effective eligibility policy, not a live adapter",
  "src/features/packages/paths.ts":
    "Canonical search/comparison/detail link construction",
  "src/features/search/query.ts":
    "Strict canonical destination/date/budget/group query contract",
  "src/features/home/planning.ts":
    "Canonical planner handoff and homepage preferences; no matching service",
  "src/features/search/filter-form.ts":
    "Draft/reset semantics and supported planner preference handoff",
  "src/components/packages/search-controls.tsx":
    "Existing accessible filter form and mobile disclosure",
  "src/components/packages/marketplace-navigation.tsx":
    "Applied/draft/comparison continuity and navigation lock",
  "src/features/search/comparison.ts":
    "Eligibility-resolved four-slot selection rules",
  "src/components/packages/comparison-draft.ts":
    "Bounded memory-only draft continuity, no persistent storage",
  "src/components/packages/marketplace-paths.ts":
    "Internal marketplace navigation path boundary",
  "src/components/packages/package-card.tsx":
    "Statically imported factual public projection; no data in unavailable branch",
  "src/features/pricing/group-quote.ts":
    "Pure NPR minor-unit formatting/reference arithmetic; not hosted pricing proof",
  "src/components/packages/comparison-controls.tsx":
    "Existing controls remain disabled without eligible inventory",
  "src/components/packages/package-photo.tsx":
    "Optimized local contract image/fallback; no invented media",
  "src/features/search/applied-filters.ts":
    "Readable filter labels and canonical removal patches",
  "src/components/packages/applied-filter-chips.tsx":
    "Existing filter removal UX using navigation guard",
  "src/components/packages/marketplace-view.ts":
    "Request-local repository snapshot; cannot enable inventory",
  "src/features/search/service.ts":
    "Eligibility/search projection imported by view; unreachable ready data from blocked adapter",
  "src/features/availability/check.ts":
    "Pure reference check; no live availability request",
  "src/features/packages/repository.server.ts":
    "Mandatory fail-closed production repository and inquiry hold",
};
const reviewed22 = audit.analyses[0].additionalChangedOrNewBeyondAuth.map(
  (path) => ({
    ...inputs.find((e) => e.path === path),
    classification: "essential-under-current-import-structure",
    reason: reasons[path],
    developmentFixtureImport: false,
    hostedSchemaRequiredNow: false,
    unfinishedQualifier: /pricing|availability|service|contracts/.test(path)
      ? "Live enforcement/integration unverified; retained as pure/blocked presentation dependency only"
      : "Existing local UI only; not live marketplace activation",
  }),
);
if (reviewed22.length !== 22 || reviewed22.some((e) => !e.reason || !e.sha256))
  throw Error("Incomplete 22-file review");
const extras = [
  "src/app/(public)/packages/compare/page.tsx",
  "src/components/packages/comparison-page.tsx",
  "src/components/packages/comparison-matrix.tsx",
  "src/app/(public)/agencies/[agencySlug]/packages/[packageSlug]/page.tsx",
  "src/app/(public)/packages/loading.tsx",
  "src/components/packages/search-skeleton.tsx",
];
const verificationPaths = [
  ...new Set([
    ...prior.exactTestSourceInventory.map((e) => e.path),
    "src/tests/unit/auth-release-input.test.ts",
    "src/tests/e2e/homepage.spec.ts",
    "src/tests/e2e/homepage-focus.spec.ts",
    "src/tests/e2e/feedback-production.spec.ts",
    "src/tests/e2e/marketplace-production.spec.ts",
    "src/tests/e2e/marketplace-comparison-production.spec.ts",
    "src/tests/e2e/marketplace-detail-production.spec.ts",
    "scripts/lib/auth-release-input.ts",
    "scripts/test-auth-release.mjs",
    "scripts/prepare-auth-public-foundation.mjs",
    "playwright.auth-release.config.ts",
    "playwright.config.ts",
  ]),
].sort();
const verificationInputs = verificationPaths.map((path) => ({
  path,
  sha256: hash(readFileSync(path)),
}));
const value = {
  ...prior,
  schemaVersion: 2,
  revisedOn: "2026-11-03",
  revision: "4H-C1.2 proposed compatibility scope",
  priorManifestSha256: hash(
    readFileSync(task.dir + "/prior-candidate-manifest.json"),
  ),
  auditOnly: false,
  compatibilityOnly: true,
  candidateCreated: false,
  candidateBuildVerified: false,
  officialCandidateCreated: false,
  simulationStarted: false,
  sourceRootPolicy:
    "Explicit working source allowed only with --compatibility; isolated inputs require guarded paths; never fallback",
  buildInputs: inputs,
  verificationInputs,
  requiredBaseDependencies: prior.requiredBaseDependencies.map((e) => {
    const selected = inputs.find((input) => input.path === e.path);
    return selected
      ? {
          ...e,
          action: "use-exact-current-reviewed-build-input",
          candidateSha256: selected.sha256,
          reason:
            "Now part of the approved public/shared foundation; actual build input overrides earlier base-only proposal",
        }
      : e;
  }),
  exactTestSourceInventory: prior.exactTestSourceInventory.map((e) => ({
    ...e,
    currentSha256: hash(readFileSync(e.path)),
    bytes: readFileSync(e.path).length,
  })),
  publicRoots,
  reviewed22,
  boundedImplicitPrerequisites: extras.map((path) => ({
    path,
    sha256: inputs.find((e) => e.path === path)?.sha256,
    reason:
      path.includes("loading") || path.includes("skeleton")
        ? "Next loading convention and existing skeleton"
        : "Existing public URL recovery/unchanged unavailable comparison; no repository or fixtures added",
  })),
  runtimeExclusions: [
    "src/app/(development)/",
    "src/components/dev/",
    "src/tests/",
    "src/components/packages/package-detail.tsx",
    "src/components/packages/detail-gallery.tsx",
    "src/components/packages/detail-price-panel.tsx",
    "src/components/packages/detail-view.ts",
    "src/features/packages/supabase-contracts.ts",
    "src/features/inquiries/",
    "supabase/",
    "scripts/",
    ".env*",
    ".git/",
    ".vercel/",
    "build/",
    "test-results/",
  ],
  uploadAllowlist: [
    ...inputs.map(({ path, sha256 }) => ({ path, sha256 })),
    { path: ".vercelignore", sha256: hash(readFileSync(".vercelignore")) },
  ],
  historicalScopeClassification: prior.currentChangesClassification,
  currentChangesClassification: prior.currentChangesClassification.map((e) => {
    const input = inputs.find((input) => input.path === e.path);
    const test = verificationInputs.find((input) => input.path === e.path);
    return input
      ? {
          ...e,
          classification:
            prior.exactCoreSourceCopies.find((core) => core.path === e.path)
              ?.classification ?? "B",
          action: "selected-current-reviewed-source",
          sha256: input.sha256,
        }
      : test
        ? {
            ...e,
            classification: "D",
            action: "verification-only-never-runtime",
            sha256: test.sha256,
          }
        : e;
  }),
  unresolvedCandidatePaths: [],
  sevenPathResolution: prior.unresolvedCandidatePaths.map((e) => ({
    path: e.path,
    decision: [
      "src/components/layout/navigation.ts",
      "src/components/layout/site-navigation.tsx",
      "src/app/(public)/packages/page.tsx",
    ].includes(e.path)
      ? "Use existing reviewed working source unchanged"
      : e.path === "playwright.config.ts"
        ? "Existing guarded config retained for broad regression; new dedicated config used for compatibility"
        : "Local test/upload configuration resolved in this batch",
    sha256: existsSync(e.path) ? hash(readFileSync(e.path)) : null,
  })),
  decision:
    "Proposed scope only. Await actual compatibility results; no simulation or release creation authorized by this manifest",
};
const manifestPath = "AUTH_RELEASE_CANDIDATE_MANIFEST.json";
writeFileSync(
  manifestPath,
  await prettier.format(JSON.stringify(value), {
    ...(await prettier.resolveConfig(manifestPath)),
    filepath: manifestPath,
  }),
);
console.log(
  JSON.stringify({
    buildInputs: inputs.length,
    reviewed22: reviewed22.length,
    explicitPublicRoots: publicRoots.length,
    fixtureInputs: inputs.filter((e) =>
      /\/dev\/|\/tests\/|\(development\)/.test(e.path),
    ).length,
  }),
);
