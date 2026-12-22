# Ghumne Auth-only release commit — local completion record

**Next gate — final read-only review, 23 October:** [concise checklist](FINAL_DEPLOYMENT_SAFETY_CHECKLIST.md) and [exact staged deployment/recovery plan](AUTH_ONLY_DEPLOYMENT_PLAN.md) prepared for the completed commit below. Owner confirms immutable Current A URL `https://ghumnenp-dojrfx5yi-beastkarma2060-4797s-projects.vercel.app` and Previous P URL `https://ghumnenp-4y1hiclqg-beastkarma2060-4797s-projects.vercel.app`; full deployed SHAs/IDs and actual rollback eligibility remain Unknown. Current/previous 6683042 prefixes are compatible with the local base but do not prove equality. Source/logging/database-dependency review is local only; no application test/build rerun or Ghumne HTTP/API request occurred. **Deployment NO-GO** pending the remaining dashboard evidence. Next remote-change proposal is one candidate-only `--prod --skip-domain` build with A preserved, then stop; no local commit repetition, Git publication, promotion or rollback is authorized. Committed worktree/payload remain untouched.

## Authorized local commit completed — 23 October 2026

The owner explicitly authorized only the pinned 18-file payload and the named local worktree/branch. **Committed successfully:** `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, parent `668304208b077589d931d9109b26d511db26b85e`, subject **feat(auth): add secure email confirmation and SSR sessions**. Branch **review/ghumne-auth-20261023**; worktree **test-results/auth-only-commit-worktree**. Approved manifest SHA-256 remains **62ea7a54476aed0b2c7ea6e156c416ae6cecf5e6430db40e664402c3a8fe9c14**.

Fresh prechecks, pre-stage, staged-blob and post-commit audits passed. The commit contains **exactly 18 approved paths: 3 modifications, 15 additions**, every raw committed blob matches its manifest SHA-256, and the parent is the exact approved base. Zero SQL/package/lockfile/pricing/marketplace delta; no credential, generated artifact, private env or receipt included. All unselected base files remain unchanged. The worktree is **Git-clean**; ignored dependency/build/test files remain local. Original main HEAD, index bytes and working files were unchanged through commit; only this plan and PROGRESS.md receive the separately requested local receipt update afterward.

**Final worktree validation:** 188 unit tests/10 files, 9 local production-browser checks (exit 0), strict TypeScript/route generation, zero-warning lint, formatting and default Next16.3.8 Turbopack production build passed. Initial worktree build rejected the shared node_modules junction; that failed receipt is preserved. The junction alone was removed after path/target checks and replaced by a physical copy of the existing locked dependencies, excluding caches. No package/dependency/source change, registry access or software installation occurred. Unit/type/lint checks and build passed with that worktree-local copy, and browser checks passed in 9.5 seconds. No outer-root warning or parent-source trace references remained; 17 client JS files passed the selected credential/token-canary scan. Synthetic config and external Node-network blocking were retained; no real Auth/API operation ran.

No remote command/publication, PR, deployment/promotion/rollback, hosted setting, email/account, cleanup or migration was performed. Remote-tracking refs remain unchanged; the new branch has no upstream. **Deployment remains NO-GO** pending the previously documented value-provenance, immutable hosted artifact/rollback, Git automation and platform privacy/routing evidence and separate release authorization. Real Auth/RLS/API and restore remain unverified.

Exact committed paths/hashes and validation receipts are in ignored **test-results/auth-only-commit-receipt/**, including **committed-audit.json** and **LOCAL_COMMIT_RECEIPT.md**. Neither this completion record nor the updated original PROGRESS.md is staged or included in the commit. **No amend or second commit is authorized or performed.** Earlier preparation/approval language below is historical; the 135-entry broad proposal remains declined.

## Historical preparation packet — before the local-only approval

Updated **23 October 2026** after the owner **declined the full 135-entry proposal**. The broad foundation snapshot is not approved and is superseded as a release proposal by this narrow packet. **Local candidate GO; deployment NO-GO.** No staging, Git worktree/branch creation, commit, fetch/push, deployment, promotion, rollback, hosted setting, real Auth/API test, cleanup or migration occurred.

## Exact candidate and approval identity

- Base: **668304208b077589d931d9109b26d511db26b85e**, repository ScholesKarmacharya/ghumnenp. Current main/index remain untouched.
- Manifest: **`test-results/auth-minimal-release-20261023/minimal-auth-release-manifest.json`**.
- Manifest SHA-256: **62ea7a54476aed0b2c7ea6e156c416ae6cecf5e6430db40e664402c3a8fe9c14**.
- Exact payload: **`test-results/auth-minimal-release-20261023/payload/`**, **18 files: 3 modifications, 15 additions**, no deletions. Every entry has its exact path, SHA-256, reason/category, base blob where applicable and candidate-source provenance.
- Candidate: `test-results/auth-minimal-release-20261023/candidate/`; ordinary filesystem export of the exact base, without `.git`, overlaid with selected source only. Not a Git worktree, branch or release commit.
- Future local branch proposed: **`review/ghumne-auth-20261023`** in a new independent worktree at **`test-results/auth-only-commit-worktree`**. Neither exists from this preparation.
- Vercel: ghumnenp / `prj_ohYkviH1cB5sUqED2rCu6jmzxTFx` / beastkarma2060-4797s-projects / `https://ghumnenp.vercel.app`; Supabase `enyfguwoqhcprqeuhain` only.

The ignored manifest/payload/evidence are review artifacts and **must not themselves be staged**. The payload's Auth release note is the only added release documentation. Broader PROGRESS/architecture/database/review packet changes remain outside the commit; this working-tree plan is a preparation record, not part of the 18-file delta.

## Classification of all 135 original entries

Exact per-path original status/hash, category, selected/excluded status and reason: **`test-results/auth-minimal-release-20261023/classification-135.json`**. Input manifest SHA-256 **1a4bdaaa68a797b8f0f435b6e4c7f8cf5f589f8c7b0359a215492a31b0659488**, preserved unchanged.

| Category                             | Original entries | Selected |
| ------------------------------------ | ---------------- | -------- |
| Required for authentication/security | 10               | 10       |
| Required dependency                  | 1                | 1        |
| Tests/documentation                  | 55               | 6        |
| Unrelated work                       | 69               | 0        |
| Total                                | **135**          | **17**   |

**118 original entries are excluded.** One new focused [Auth-only release note](AUTH_ONLY_RELEASE.md) brings the final patch to 18 files. The category tests/documentation also contains excluded database/marketplace/lifecycle docs/tests; being in that category does not select them.

Selected paths:

| Paths                                                                                             | Purpose                                                                               |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `src/app/auth/confirm/page.tsx`, `src/components/auth/email-confirmation.tsx`                     | Branded explicit confirmation flow, fragment scrubbing, no automatic link consumption |
| `src/app/auth/confirm/verify/route.ts`, `src/features/auth/confirmation-policy.ts`                | Bounded same-origin POST, pinned target, safe errors and redirects                    |
| `src/lib/supabase/confirmation.ts`, `src/lib/supabase/auth-fetch.ts`                              | Request-specific cookie staging, allowed transport, upstream redaction                |
| `src/proxy.ts`, `src/lib/supabase/proxy.ts`                                                       | Session refresh/cookie propagation/privacy; no role authorization claim               |
| `src/components/layout/brand-link.tsx`                                                            | Optional prefetch=false dependency; existing callers retain behavior                  |
| `next.config.ts`, `.vercelignore`                                                                 | Development Auth-URL logging suppression and private-upload exclusions                |
| `src/tests/unit/auth-confirmation.test.ts`, `src/tests/unit/auth-proxy.test.ts`                   | Offline mocked security/session/route/template regressions                            |
| `playwright.auth.config.ts`, `src/tests/e2e/auth-confirmation.spec.ts`                            | Local production-browser Auth/accessibility checks plus baseline public smoke         |
| `supabase/auth-api/templates/confirm-signup.html`, `confirm-signup-local.html` in the same folder | Proposed mutually exclusive fragment templates, no dashboard application              |
| `supabase/auth-api/AUTH_ONLY_RELEASE.md`                                                          | Standalone scope, results, configuration/security limits and approval boundary        |

Explicitly excluded: all migration 002–009 **changes**, pricing/group-quote work, package/search/comparison/inquiry routes/contracts, homepage/navigation/CSS/photography changes, hosted Auth/API lifecycle/cleanup tools, database preflight/ledger/fixture/pgTAP changes and broad project-history docs. Base already tracks migration drafts; those files remain byte-for-byte base with **zero SQL delta**, not deleted from repository history. No SQL command ran.

Package dependencies, lockfile, scripts, TypeScript/Vitest configs, env utilities, empty database types, UI primitives, CSS/tokens/fonts and root layout are inherited unchanged. The baseline package needs no new dependency or Auth convenience script; the documented direct Playwright command works. Manifest inherited-dependency hashes and full candidate audit prove dependency closure. No `.env.local`, saved values, key containers, private receipts, `.next`, `.git` or dependency folders enter the payload.

## Candidate-specific corrections

The base has no `/packages` route. The isolated policy/client therefore default to and allow **`/` only**, rather than importing marketplace work. The unit tests reject explicit `/packages` and exercise the root destination. Existing proposed templates omit next and now resolve to root under that policy. Browser tests continue to root; their context blocks nonlocal browser requests. The candidate Playwright config drops the unrelated marketplace spec while retaining the baseline homepage/preview smoke.

These changes are explicit adaptations with new hashes, not claims that all candidate files equal the broader working files. **Do not stage working-tree Auth files as a substitute**: the existing development policy/UI/tests still support marketplace continuation. The fixture-only SQL, application configuration and unrelated development work remain unchanged.

## Actual isolated validation

Validation ran from the exported candidate, using the unchanged installed locked dependencies through a node_modules junction. No install was performed. The runner cleared service/platform env inputs, supplied only an inert publishable-key fixture, disabled telemetry and blocked external Node networking. Browser valid-result responses were intercepted locally; server-side positive Auth was never invoked.

| Check                | Command within candidate / actual outcome                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| Unit tests           | `node node_modules/vitest/vitest.mjs run`: **188 passed / 10 files**                                         |
| Strict TypeScript    | `next typegen` then `tsc --noEmit`: **pass**                                                                 |
| Lint                 | Candidate `eslint . --max-warnings=0`: **pass, zero warnings**                                               |
| Production build     | Default `next build`, Next16.3.8 Turbopack: **pass**                                                         |
| Production browsers  | Direct Playwright Auth config: **9 passed, exit 0**, 8 Auth + 1 baseline public smoke                        |
| Source integrity     | **18 exact changes; no unexpected change/deletion, no SQL delta/private env files**                          |
| Dependency isolation | Required inherited files unchanged; **zero parent application-source references in 9 build trace manifests** |
| Client/privacy scan  | **17 client JS files**, no private-key/service-role/token-canary findings; selected-text scan passed         |
| Formatting           | Selected files formatted; final doc/source/manifest integrity checks recorded separately                     |

Build route output is homepage, `/auth/confirm`, `/auth/confirm/verify`, baseline not-found and `/ui-preview`, plus proxy; no marketplace route was imported. The inferred outer-workspace-root warning remains because of nesting/shared dependencies. Traces reference no parent application source outside node_modules. This is a source-complete build with reused dependencies, not a clean dependency-install attestation; the later independent checkout should install from the unchanged lockfile.

Initial browser run completed nine assertions but hung during sandboxed Windows teardown; its incomplete receipt/log are retained. Only that verified local process tree was stopped. The complete rerun with normal local child-process permissions passed in **9.3 seconds**, without skipping or weakening assertions. No host API call, real account/token, email, fixture, SQL, cleanup or setting was used.

Evidence under `test-results/auth-minimal-release-20261023/`: category packet, full path hashes, candidate-audit.json, individual command logs/exit receipts, source snapshots/payload, browser screenshots and the incomplete/complete browser receipts. These stay ignored. Heuristic secret scans do not certify Git history, all ignored private files or cloud-only secrets. The saved Production values were not used in the build.

## Saved values and remaining hosted blockers

The existing local CLI credential file was present but initially unreadable in the sandbox. The authorized Ghumne-only Vercel project **GET** with normal read permission then returned **HTTP 403**; **no environment values were retrieved**. No credential refresh/login, env pull, key change or other project access followed. Evidence: `vercel-private-verification.json`. The browser runtime also could not initialize, so no dashboard inspection was possible. Do not infer saved values from local configuration.

Still pending:

1. Privately verify the saved URL exactly matches Ghumne and the existing key is Publishable from that project; owner confirms Project scope/Production-only names, but provenance/value and effective deployment inputs are unverified. Report booleans only, never values.
2. Full deployed source SHA, immutable ID/URL/time and retained rollback eligibility. Current Ht9b2fDnY and previous EDAKWuTDF show 6683042; the local full base SHA does not establish the deployed full SHA. Older ddb39d7 is not an assumed fallback.
3. Git automatic Production/Preview behavior, ignored-build/deploy hooks/auto-assignment and external CI. No branch push/PR/merge is a safe preparation step until that is reviewed. No automation setting is changed to obtain isolation.
4. Query/body/header redaction, team/third-party integrations, retention/access, routing/cache/forwarding and actual protection coverage. Standard Vercel Authentication does not prove the canonical Production host is private; no project Drains does not exclude other capture.
5. SMTP/recipients/controlled inbox and later Supabase exact URL/template activation. These block live confirmation testing, not local commit preparation. Disabled CAPTCHA/leaked-password protection and production abuse controls need a later launch review. Recovery is not restore-tested; real Auth/JWT/API/RLS behavior remains unverified.

Use [remaining nonsecret Vercel findings](VERCEL_GIT_DEPLOYMENT_REVIEW.md). Do not repeat the owner-confirmed identity, repository/main, Node/framework/root and name/scope checks except for drift. No Vercel/Supabase setting correction is implicit in approval of code.

## Why an export now and a separate worktree later

A filesystem export was safest for this task: it changes no Git index/branch/metadata and cannot inherit the 118 excluded changes. Switching the dirty main tree onto a release branch would retain unrelated modified/untracked work. A future **new worktree from the pinned base**, with a new local review branch and only this exact payload overlaid, is safer for the actual commit. Worktree creation itself writes local Git metadata/index and is held until the local-only approval below. Merely creating a local branch/worktree does not publish to Vercel; no push is included.

## Exact next local-only approval — not granted

Suggested approval scope:

> I authorize creating only a new local worktree at `test-results/auth-only-commit-worktree` and local branch `review/ghumne-auth-20261023` from base `668304208b077589d931d9109b26d511db26b85e`, applying, staging and committing only the 18-file payload bound to manifest SHA-256 `62ea7a54476aed0b2c7ea6e156c416ae6cecf5e6430db40e664402c3a8fe9c14`. Stop on any hash/path/base/hook mismatch. Do not change my existing working tree/index, fetch, push, open/merge a PR, deploy, alter hosted settings or run hosted tests/SQL.

After such approval only:

1. Recheck base/main/index, exact manifest/payload hashes, worktree/branch absence, hooks/custom filters/signing behavior and installed versions. Stop on drift or an unexpected hook rather than disable/bypass it.
2. Create the named worktree/branch from the exact base; no remote command, no clean/reset/stash of current work.
3. Verify each target is base/absent as declared, overlay only the 18 payload files, and stage only those exact paths using `--`. Do not copy node_modules, env, Git metadata, manifests/receipts, artifacts or broader working files.
4. Check the exact staged path set, full staged diff and staged credential scan. Account for existing LF normalization; compare staged blobs to the candidate's Git-normalized content, retaining raw SHA-256 evidence. Zero SQL/package/lockfile/unrelated delta is mandatory. Stop rather than auto-repair any mismatch.
5. Validate candidate/source equivalence; if any source changes, refresh tests and approval packet before committing. A fresh independent dependency install/build is required before later deployment. Do not execute connectivity/harness/cleanup/migration scripts.
6. Make the local commit only after all reviewed guards pass within approval; return its full 40-character SHA, parent and scope. **Stop before every remote operation**. No push to main or any other branch, PR/merge, Vercel linking/deploy/promotion/rollback or Supabase operation follows.

A later **code-only release approval** must bind that full commit, verified project/team/values, exact publication path, staged candidate checks, promotion scope and named rollback contingency. Supabase URLs/templates, signup/email, roles/API tests, cleanup-scope versus actual deletion, migrations and recovery retain separate approvals. The 135-entry proposal remains declined; no broad staging is authorized.
