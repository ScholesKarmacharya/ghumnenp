# Turn 4H-C1.2 — controlled public-foundation compatibility

3 November 2026. Local compatibility preparation and verification only. **No official release candidate, Git export/release simulation, commit, tag, push, upload, deployment, hosted request, account/email operation, migration or hosted setting change.** Application runtime files were not edited. The frozen Auth release is not used as an execution/cache directory.

The prior Phase 1 stop is superseded only for the public foundation authorized in this turn. The local inventory now resolves the Auth/default `/packages` destination and preserves current homepage navigation instead of mixing current Auth with an older public shell. Real Auth/API/RLS, mail delivery, password policy, restore and Production readiness remain unverified.

## Scope and exact manifest

[AUTH_RELEASE_CANDIDATE_MANIFEST.json](AUTH_RELEASE_CANDIDATE_MANIFEST.json), schema version 2, is a **revised proposed inventory**, not an official candidate or commit approval. It contains:

- All 49 previously scoped Auth/configuration/type sources with their provenance.
- **137 exact build inputs**, including Auth, existing public routes, necessary homepage/layout/shared UI, configuration, local images/fonts and licenses. Every entry records its source path, byte count, SHA-256, base hash where available and local imports.
- `reviewed22`: individual requiredness, reason, hash, dependency and unfinished/live-integration qualifications for every originally identified public file.
- `boundedImplicitPrerequisites`: six adjacent existing public URL/loading files, disclosed below.
- Separately pinned `verificationInputs`, which never enter the runtime build copy; template references remain review/test material.
- An explicit `uploadAllowlist`, runtime exclusions, updated selections and preserved historical classification. The local ignore policy is an additional exclusion layer, not permission to upload.
- Seven-path resolutions; no unresolved implementation placeholder was filled with fake content.

The previous proposed manifest, SHA-256 `a68fc9161fe1447aee050d1348dc34ffbecda010e050597a8bd7730b1fbce7d2`, is preserved under the unique task evidence directory. No source is retrieved from Git or the broad tree to compensate for a missing allowlisted input at execution time. Git is read only to record base provenance when preparing the inventory.

Build inputs use exact current bytes. Earlier base-only recommendations for CSS/header/footer/package configuration are explicitly superseded where those files now belong to the reviewed public foundation. Package dependency versions/lockfile remain unchanged; existing local test aliases are not deployment hooks or instructions to run marketplace tests/SQL automatically. No new dependency was introduced.

## Review of all 22 files

All 22 are essential **under the existing import/component structure**. That conclusion follows individual source review and the actual closure/build, not their membership in the earlier list. Removing them would require a refactor or change search behavior. None imports development fixtures or requires a hosted schema while the public repository stays blocked.

| File                                                 | Why retained / limits                                                                                                                              |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/(public)/packages/page.tsx`                 | Existing canonical route and confirmation destination; normalizes requests before rendering                                                        |
| `src/components/packages/search-page.tsx`            | Existing unavailable/invalid/error/results composition, preferences and trip-brief fallback; no replacement marketplace                            |
| `src/features/packages/contracts.ts`                 | Shared projection/eligibility types and local default policy; not evidence of hosted subscriptions or moderation                                   |
| `src/features/packages/paths.ts`                     | Canonical internal search/comparison/detail URL construction                                                                                       |
| `src/features/search/query.ts`                       | Strict destination/date/group/minor-unit budget validation and URL serialization                                                                   |
| `src/features/home/planning.ts`                      | Supported planner preferences, canonical handoff and local trip brief; no live agency matching                                                     |
| `src/features/search/filter-form.ts`                 | Filter drafts, independent reset semantics and context-aware fallback                                                                              |
| `src/components/packages/search-controls.tsx`        | Existing labeled filters, validation associations, mobile disclosure and actions                                                                   |
| `src/components/packages/marketplace-navigation.tsx` | Applied/draft separation, synchronous navigation lock, comparison continuity and focus behavior                                                    |
| `src/features/search/comparison.ts`                  | Resolved eligibility, de-duplication and four-slot limit; supplied IDs are not eligibility                                                         |
| `src/components/packages/comparison-draft.ts`        | At most two memory-only draft entries; no private/draft URL or persistent storage                                                                  |
| `src/components/packages/marketplace-paths.ts`       | Internal navigation boundary; no arbitrary return URL                                                                                              |
| `src/components/packages/package-card.tsx`           | Statically required factual projection; no cards can render from the unavailable adapter                                                           |
| `src/features/pricing/group-quote.ts`                | Existing pure NPR arithmetic/formatting; unsupported discounts/incomplete fees fail to a quote requirement. Hosted pricing parity remains untested |
| `src/components/packages/comparison-controls.tsx`    | Existing selection/removal controls; unavailable inventory cannot enable valid selections                                                          |
| `src/components/packages/package-photo.tsx`          | Existing optimized-image and failure/missing fallback, alt/credit contract and sponsored label; no new media                                       |
| `src/features/search/applied-filters.ts`             | Readable labels and removal patches using the canonical contract                                                                                   |
| `src/components/packages/applied-filter-chips.tsx`   | Existing accessible removal actions through the navigation lock                                                                                    |
| `src/components/packages/marketplace-view.ts`        | Request-local candidate snapshot; cannot activate the repository                                                                                   |
| `src/features/search/service.ts`                     | Pure eligibility/projection/ranking/pagination imports. Live RPC/catalog completeness and subscription enforcement remain unverified               |
| `src/features/availability/check.ts`                 | Pure local reference check; not a live capacity/availability query                                                                                 |
| `src/features/packages/repository.server.ts`         | Required fail-closed adapter: ready=false, unavailable candidates, no database client/toggle; inquiry submission remains unavailable               |

Exact hashes and imports are in `reviewed22`/`buildInputs`. Pricing, availability, subscriptions, sponsorship and package publication **are not activated** by selecting their presentation contracts/reference functions. Migrations 002–009 remain pending and are unnecessary to execute these unavailable public views or traveler Auth.

## Bounded adjacent dependencies and exclusions

Preserving existing public recovery URLs and Production regression assertions also requires the following **existing, unchanged** entries:

- `src/app/(public)/packages/compare/page.tsx` — hardcodes empty items and `unavailable`; query IDs do not supply packages.
- `src/components/packages/comparison-page.tsx` and `comparison-matrix.tsx` — the existing comparison view and its static import. The matrix receives no public data while the route is unavailable. They reuse the reviewed query/selection/pricing/photo dependencies; no new data service or feature was implemented.
- `src/app/(public)/agencies/[agencySlug]/packages/[packageSlug]/page.tsx` — validates slugs and returns the same unavailable response for every valid pair; no existence/approval inference or inventory lookup.
- `src/app/(public)/packages/loading.tsx` and `src/components/packages/search-skeleton.tsx` — existing Next loading convention and matching skeleton. The small shared loading primitive is inherited.

These six adjacent files total 613 existing source lines. They close current public URL/loading behavior; they do not add the rich package-detail workflow, another backend domain, fixtures, security changes or schema dependencies. This is the bounded compatibility inclusion used here, not permission to take the complete marketplace folder.

Excluded from build/upload inputs: all development preview routes, `components/dev`, test/provider sources, full `package-detail.tsx`, gallery/price/detail-view/presentation implementations, live Supabase marketplace contracts, inquiries, migration SQL, seeds, hosted-test tooling and private/evidence files. Generic shared UI/tokens and the existing local photo/font files are retained only as transitive/public-layout prerequisites. No licensed asset or credit was invented or changed.

Production fixture-exclusion checks pass against a build with **no fixture modules or development route inputs**. It returns 404 for `/ui-preview` and the development marketplace paths. Public query flags cannot enable inventory; public comparison/detail remain honest unavailable views.

## Homepage and navigation

The manifest includes the current homepage composition, planning contract, required CSS/tokens, header/footer, neutral Account navigation, and the exact validated focus components. Their runtime bytes are unchanged. Header interaction still closes the menu before its layout-effect request; the homepage resolves a live visible heading and focuses once. Different routes/queries, keyboard/modified clicks, planner drafts, reduced motion, highlight timing and responsive behavior are preserved.

No arbitrary timeout, retry loop or new focus manager was added. The original homepage `toBeFocused()` and URL assertions were not weakened. Production and connected browser checks cover 320/375/768/1440px, keyboard, enlarged text and automated accessibility under the existing test matrix. Emulated Edge is not proof of physical Safari/Android behavior.

## Seven-path resolution

| Path                                        | Resolution                                                                                                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/layout/navigation.ts`       | Exact current neutral Account entry/public destinations selected; no client-side session inference                                                    |
| `src/components/layout/site-navigation.tsx` | Exact current source and its homepage dependency closure selected; validated focus fix retained                                                       |
| `src/app/(public)/packages/page.tsx`        | Existing route plus reviewed dependencies selected; no placeholder or redirect change                                                                 |
| `playwright.config.ts`                      | Current guarded root configuration retained as test/reference source; no unnecessary edit. Dedicated release-test configuration is used for this task |
| `playwright.auth-release.config.ts`         | Implemented: explicit source-root test directory, hash validation, dedicated output, no retries and owned server lifecycle                            |
| `scripts/test-auth-release.mjs`             | Implemented: explicit source and manifest hash, allowlisted copies, inert blocked-network build/test environment, real exits and source checks        |
| `.vercelignore`                             | Local exclusion policy tightened for build/test/private/SQL/development/unrelated source material; no Vercel setting/upload change                    |

## Test harness architecture and safeguards

`scripts/lib/auth-release-input.ts` requires an explicit absolute input root and resolved, hash-pinned manifest. The working repository is accepted only with **explicit `--compatibility`**; there is no cwd fallback. Future isolated inputs must use a strict local input namespace and contain the declared files. Missing, changed, duplicate/case-aliased, traversal, protected/frozen, linked, secret-format and disallowed runtime paths fail closed. Test/provider/script sources cannot become runtime inputs.

The runner copies files individually from `buildInputs`, never a source directory. Browser definitions come from the explicit input's test directory; verification sources and execution tools are pinned separately. The orchestration tools/model remain the explicitly reviewed local tooling, with their hashes checked; they are not application fallbacks. No private environment file or inherited Auth/token/proxy/NODE_OPTIONS configuration is copied into build/test processes.

Each execution uses `test-results/auth-turn4hc2-<UUID>/site` for its compiler/runtime fixture and a dedicated guarded `browser`/`connected` leaf. A pre-existing directory is fatal. Screenshots use the same fresh fixture as cwd, protecting old hardcoded screenshot names. Durable logs, run JSON, reporter results and source hashes are outside Playwright cleanup under `build/auth-public-foundation-4hc2/`. Existing Windows IPC readiness/cleanup acknowledgement, natural exit and port-release checks are reused. No broad process kill or recursive delete is used.

The browser suite uses actual local Production handlers; many existing UI tests intercept application responses and remain labeled as such. Connected tests use actual Next/SDK/cookie/DAL handlers with a stateful **loopback-only** Auth/profile model. The apparent canonical HTTPS origin is CONNECT-tunneled to loopback using an ephemeral local test certificate; no real Supabase/canonical-host request occurs. Mock policy values are explicitly inert and do not establish the unknown hosted policy. Existing private canary and client-script scans remain bounded checks, not a claim of zero infrastructure logging.

These are test-only compatibility build fixtures from explicitly selected current files. **No pinned-base Git export, combined release-source simulation, official immutable candidate, source upload bundle or release commit was created.** A later disposable release simulation must independently reconstruct the proposed payload/base and validate its own provenance and dependency/tool isolation. The current Next warning about nested lockfiles/workspace-root inference remains recorded; parent installed dependencies are used for these compatibility tests.

## Validation results

| Check                                    | Actual result                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Full unit suite                          | **874/874**, 31 files, exit 0; 32 new input/manifest guard cases relative to 842                                                            |
| Connected actual-handler model           | **55/55**, exit 0; includes default confirmation Continue → `/packages` → neutral Account, and both permitted password-login landing routes |
| Auth/public/homepage Production browsers | **168/168**, exit 0, two complete compatibility runs; 126 Auth/public + 25 homepage + 11 focus + six infrastructure                         |
| Original touch URL/focus check           | **30/30**, exit 0, retries zero, controlled serial run; prior 50/50 receipt remains separate historical evidence                            |
| Strict TypeScript/type generation        | Exit 0                                                                                                                                      |
| Zero-warning lint                        | Exit 0                                                                                                                                      |
| Task-scoped formatting                   | Final check recorded with completion evidence; five unrelated historical documentation warnings remain outside this task                    |
| Allowlisted isolated Production builds   | Passed for the recorded final browser runs; final metadata-only inventory build recorded separately                                         |
| Negative CLI guards                      | Four expected exit-1 rejections: missing source, frozen source, implicit working root, wrong manifest hash; no build-output root created    |
| Private/client canaries                  | No private inert credential marker detected in final tested output/client scripts; per-run script counts retained                           |

The first connected attempt returned **53 passes / two failures, exit 1**. Both failures were new tests using `getByLabel("Email address", exact:true)` against a label whose raw text includes the required marker. They now locate the exact accessible textbox name; all URL/identity/availability assertions remain. No application change or assertion relaxation was used. That failed run is retained; the subsequent 55/55 result does not erase it. Initial unit runs (23 focused, then 869 full) are also retained rather than presented as new distinct tests.

Final browser executions used the preserved tested manifest SHA-256 `f4f6c227b0c8a31ac132aec79d068fb3339977cdeea152a55034e167721dcf4a`. The final proposed inventory adds/corrects metadata, base/current selection wording, the existing guarded root config reference and upload allowlist, and formats JSON. **All 137 build-input paths and hashes are identical.** Executed test/runner/server/config source hashes are unchanged; only the inventory generator's metadata/formatting source changed afterward. Final unit/lint and build-only checks validate that final inventory; no full browser repeat is required for metadata-only changes. Both exact manifest versions are preserved under the task evidence directory.

## Final receipts

Final proposed manifest SHA-256: **`eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13`**. This identifies local review data, not an authorization to create a candidate or upload it. Task-scoped formatting passed with exit 0. The final metadata-only Production build and final 874-test unit/lint checks also exited 0.

| Compatibility execution    | UUID                                   | Result                                        |
| -------------------------- | -------------------------------------- | --------------------------------------------- |
| Initial build-only         | `6630ae41-30ef-42e3-981e-89f9afcd4f58` | Build exit 0                                  |
| First complete browsers    | `c7b7f8ba-7931-4a62-b52b-c9cdde392d53` | 168/168, exit 0                               |
| Initial connected run      | `aebf7996-80f5-46e6-8af3-a612f3064dd4` | 53 passed / two new selector failures, exit 1 |
| Corrected connected run    | `edaa9bff-f606-4a47-9188-6d84471564f1` | 55/55, exit 0                                 |
| Final complete browsers    | `f1aacb4c-1dd2-4a28-b4e2-ea327b7485d4` | 168/168, exit 0                               |
| Original touch regression  | `de6aa5be-0875-441d-961d-692f2c0c9a5d` | 30/30, exit 0                                 |
| Final inventory build-only | `1f6e60a0-6432-44b4-a1ed-2dfcb8efb281` | Build exit 0                                  |

Durable run folders are `build/auth-public-foundation-4hc2/auth-turn4hc2-<UUID>/`; original reporter JSON records every case/repetition. All browser runs, including the failed attempt, acknowledged server cleanup, exited their owned server naturally with code 0 and released their ports. Final runs scanned 23 client scripts without a private canary match. `negative-cli-results.json` records four expected exit-1 guard failures with no created build output; these are successful negative probes, not application test failures.

## Source and artifact preservation

Task-start baselines cover **387 source/config/document paths** and **9,808 pre-existing artifact files/links**, including the earlier 1,921-file baseline, the frozen checkout and newer test evidence. Final receipts compare those exact bytes, allow only the authored paths below, restore the saved generated `next-env.d.ts` bytes after type generation and check root/frozen index hashes and frozen Git status. No historical artifact is removed or overwritten by a new runner.

Final preservation passed with exit 0: no unexpected authored-source drift, no changed/missing protected artifact, no build-input or verification-input drift, identical 137-file build arrays in the tested/final manifests, both Git indexes unchanged, frozen Git status clean and all five test ports free. The initial preservation check exited 1 because its broad root snapshot classified the **ignored `tsconfig.tsbuildinfo` incremental compiler cache** as source. That receipt is retained as `preservation-initial-cache-flag.json`. The changed cache is explicitly recorded with before/after hashes and validated compiler version 6.0.3, rather than claimed restored or silently hidden. It is a generated effect of the required TypeScript command, not an application edit or release payload. No previous cache contents were recovered.

The earlier Playwright incident did delete ignored historical evidence and the frozen checkout directory; tracked frozen files were reconstructed from retained Git/index data. **The lost original ignored manifests, receipts, screenshots and caches remain unrecovered.** New baselines, manifests and screenshots do not recreate them. The frozen commit remains `ad0eaced8b15e5edeb2ab175b98b283f93252da5`.

Windows sandbox logon error 1909 recurred during final tooling checks. Separately approved local execution outside that blocked identity was used without changing account settings or global Git configuration. Frozen Git inspection uses a command-local safe-directory declaration and optional locks disabled.

## Exact authored files

1. `.vercelignore`
2. `AUTH_RELEASE_CANDIDATE_MANIFEST.json`
3. `scripts/lib/auth-release-input.ts`
4. `scripts/test-auth-release.mjs`
5. `scripts/prepare-auth-public-foundation.mjs`
6. `playwright.auth-release.config.ts`
7. `scripts/serve-auth-test.mjs` — new guarded test-site namespace only
8. `scripts/serve-connected-auth.mjs` — new guarded test-site namespace/formatting only
9. `src/tests/unit/auth-release-input.test.ts`
10. `src/tests/connected/auth-journeys.spec.ts` — stronger landing/continuity coverage
11. `AUTH_PUBLIC_FOUNDATION_COMPATIBILITY_REVIEW.md`
12. `PROGRESS.md`

Ignored compiler/test snapshots, synthetic guard fixtures, durable logs/manifests/checkpoint receipts are test artifacts, not application source or a release payload. No existing homepage, marketplace or Auth application runtime file, migration or frozen release file was edited.

## Decision and next boundary

**Compatibility is locally validated; a separately authorized disposable source simulation is safe to attempt with this resolved inventory and the recorded limitations.** That future step should reconstruct only the reviewed source/reference/test payload, use locked installed dependency versions in an independent test tree, verify exact hashes and rerun its matrix. Do not infer that a Git-based independent release reconstruction has already passed.

Official candidate creation, commit/tag/push, hosted Auth/API tests, settings/templates/environment changes and deployment remain **NO-GO / unapproved**. Remaining hosted blockers include environment-value provenance, actual password policy, SMTP/recipient/inbox/redirect/template configuration, real signed-JWT/Data API/RLS permissions, session behavior and logging/protection/source/rollback evidence. Migration 001 is the only required application schema; 002–009, billing, agency/admin features and unrelated projects remain untouched.

Stop here. **No automatic simulation or release creation follows these checks.** The next separate approval is for one disposable local source simulation of the reviewed final manifest, without commits, uploads or hosted operations.
