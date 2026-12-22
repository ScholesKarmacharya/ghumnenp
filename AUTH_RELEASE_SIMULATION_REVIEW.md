# Overnight Phase 2 — fresh isolated simulation PASS

4 November 2026. This section supersedes the failed C3.3 gate below; historical failures and receipts remain intact. Phase 1's authorized two-file history correction passed before this independent simulation began. **No official candidate, commit, deployment or hosted operation.**

## Inputs and isolation

- Application: **137 inputs**, manifest SHA-256 `5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2`.
- Verification: **136 inputs**, manifest SHA-256 `253809736757a8765139455b4b86f294b7c3bbfc4267fc81e621a0ec5a67bd43`.
- Relative to the preserved pre-task manifests: exactly **two authorized runtime changes and five verification changes**, zero added/removed paths. Exact before/after hashes: `build/auth-overnight-4hc34/task-7d1c8abb-a887-456d-a733-1d99431bf363/authorized-input-delta.json`.
- Fresh full simulation: `test-results/auth-turn4hc34-be10b7de-0f5c-42ef-989e-d533bc04ef97/`; receipts: `build/auth-overnight-4hc34/simulation-be10b7de-0f5c-42ef-989e-d533bc04ef97/`.
- Separate fresh network-diagnostic clone, with identical application/verification pins: `test-results/auth-turn4hc34-4919f7d4-4047-44c3-a43a-4efb8aaa660d/`. It has its own build and ephemeral TLS; existing TLS/evidence is never overwritten.

Each tree contains copied allowlisted application sources, a separate verification packet and 22,905 locally copied dependency files. No install/download, private environment file, Vercel metadata or source-worktree fallback is used. Static-read application references are internal hardlinks to the copied application, never the original checkout. The 27 SQL sources are offline text/parsing references only. Three synthetic fixture files exist only in verification, not the application build inputs. Path traversal, linked inputs, duplicate/case-alias paths, absent hashes, drift and unspecified roots fail closed. Caches and outputs are fresh, scoped and retained.

## Actual results

| Required operation                                      | Actual result                                                    | Exit   |
| ------------------------------------------------------- | ---------------------------------------------------------------- | ------ |
| Clean webpack production build                          | PASS                                                             | 0      |
| Strict application and verification TypeScript          | Both PASS                                                        | 0 each |
| Lint and scoped formatting                              | 11 + 11 batches PASS                                             | 0 each |
| Full unit suite                                         | **874 passed**, all 31 files, no failed/pending tests            | 0      |
| Connected actual-handler/stateful Supabase mocks        | **55 passed**, no skipped/flaky cases                            | 0      |
| Full Auth/public/homepage/focus/infrastructure browsers | **173 passed**, no failed/skipped/flaky cases                    | 0      |
| Original touch-focus case, repeat-each 30               | **30/30 consecutive**                                            | 0      |
| Original history-restoration case, repeat-each 30       | **30/30 consecutive**                                            | 0      |
| Production output/trace exclusion                       | PASS, 23 traces / 3,394 entries                                  | 0      |
| Independent network diagnostics                         | **60 checks passed**, zero unauthorized listener hits            | 0      |
| Pre-existing artifact preservation                      | **331,942 entries**, full content hashes/type/link checks passed | 0      |

The 173 browser cases comprise 126 Auth/public checks (including 15 marketplace Production checks), 25 homepage cases, 16 focus/history cases and six infrastructure cases. Do not add repeat counts to that unique-suite count. Phase 1 separately passed the same 55 connected cases and 30+30 original repetitions; the unchanged original and failed intermediate revision remain documented in `AUTH_HISTORY_RESTORATION_REVIEW.md`.

### Exact execution entry points

The stage command requires the explicit reviewed pin:

```powershell
$env:GHUMNE_REVIEWED_APP_MANIFEST_SHA256='5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2'
node scripts/prepare-auth-offline-simulation.mjs stage
```

The actual staged runner was `test-results/auth-turn4hc34-be10b7de-0f5c-42ef-989e-d533bc04ef97/verification/scripts/run-auth-offline-simulation.mjs`, invoked with the absolute sibling `simulation.json` receipt and, sequentially, **build, static, unit, connected, browser, touch, history-repeat, verify**. Every child command, full argument list, CWD, environment **names** and real exit code is recorded in each operation's `commands.json`. `diagnostic` used the separately staged `4919f7d4` tree after the main runner released its ports. All browser retries are zero.

The output scan recorded zero fixture/private-credential markers, SQL-reference markers, environment files or trace-boundary violations. Network diagnostics exercised actual local HTTP/HTTPS application handlers, 23 rejected CONNECT authorities, blocked external/Supabase/unauthorized loopback targets, nonzero unhandled-denial/unowned-startup subprocesses and owned cleanup. They do not contact hosted services. The old-rule negative browser failure is an expected diagnostic assertion, not a hidden application-suite retry.

## Preservation and limits

The initial snapshot and full comparison are in `build/auth-overnight-4hc34/task-7d1c8abb-a887-456d-a733-1d99431bf363/`. The original and frozen Git indexes match their initial hashes; frozen HEAD remains `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, Git-clean. Root HEAD remains `668304208b077589d931d9109b26d511db26b85e`. No migration or Auth implementation file was edited. Simulations generate only local dependency copies, Next/type/Vitest caches, ephemeral TLS and guarded browser/evidence leaves. No evidence directory was deleted or reused. The previously lost ignored artifacts remain **unrecovered**.

Windows sandbox launch error **1909** occurred for several orchestration/inspection launches. Those processes did not start; the same bounded local operations were rerun through the tool's required escalation mechanism. The staged network guard and exact-target proxies remained active. No failing assertion or cleanup exit was converted to success.

**Phase 2 PASS:** the read-only readiness audit may proceed. Local mocks, emulated Edge/Chromium and negative network tests do not establish real Supabase, signed-JWT HTTP/RLS, email, physical-device or recovery-restore correctness. Hosted verification and deployment remain **NO-GO**.

---

# Turn 4H-C3 / C3.1 — disposable simulation status

## Latest result: C3.3 HTTP CONNECT fixed; client history restoration blocks completion

3 November 2026. Owned CONNECT now permits only the two literal authorities of the current IPC-owned HTTP server, with verified source/address/process/lifecycle and a fixed numeric upstream. Focused network diagnostics passed: 14 real APIRequestContext outcomes, 23 rejected authorities, browser access, zero decoy hits and preserved nonzero-denial exits. No application source or existing assertion changed. [Current implementation, limits and evidence](AUTH_RELEASE_PROXY_DIAGNOSIS_REVIEW.md).

Fresh simulation `auth-turn4hc33-5e1c89bb-84db-4888-a439-aff64364e22a` passed its build, strict application/verification TypeScript, lint/formatting, **874 units**, **55 connected Auth cases** and read-only final output/trace scan. All six previously blocked HTTP tests passed. Combined browsers returned **167 passed / one failed**, exit 1. The remaining homepage unmount/back test failed again in one unchanged, traced diagnostic: the URL returns home but packages remain rendered, with no network request after back. The exact internal history cause is unproven; correcting application/router behavior exceeds the authorized proxy-only scope.

The separate 30-touch run and conditional production-readiness audit were not started. Application manifest remains the unchanged 137-file `eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13`; offline packet has 136 inputs at `df04d9cc40608fa4231fbcd647e1805f13e442f657160aa3f55da97507e2b830`. **Simulation/candidate/hosted testing/deployment remain NO-GO.** The next approval is a narrow homepage/history runtime investigation and correction; no such change was made. Earlier failures and all new traces remain retained.

## Latest result: C3.2 Chromium correction passed; HTTP request transport gate failed

3 November 2026. Controlled before/after diagnostics confirmed that the wildcard Chromium resolver rule blocked the numeric loopback proxy address. Adding an explicit `127.0.0.1` resolver exception, while requiring exact-target proxies and finite Node service ports, restored actual HTTPS handler access. Independent diagnostics passed with zero hits on the unauthorized listener; external and Supabase tunnels remain denied. [Full mechanism, policy and evidence](AUTH_RELEASE_PROXY_DIAGNOSIS_REVIEW.md).

Fresh simulation `auth-turn4hc32-913b8218-570e-441a-be2d-d67509a78a6d` passed **874 units / 31 files**, **55 connected Auth cases**, its clean webpack build, strict application/verification TypeScript and all lint/format batches. The combined browser run returned **162 passed / six failed**, exit 1. All six failures are Playwright HTTP APIRequestContext calls: its agent uses CONNECT, which the new public proxy rejects with 403 before the request reaches the application. Browser page navigation, 25 homepage, 11 focus and 15 marketplace Production cases passed. The six original expected statuses were not changed.

The Phase-2 stop condition was honored: no suite retry, separate 30-touch run, final output-scan gate, proxy fix or Phase-3 audit followed. Application manifest remains `eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13` / 137 files; test-only manifest now has 136 inputs at `3f4f43ec852c4507e173d58962d228047f596b4eacfc1c0ad2bb04e5e85219a4`. No application runtime, assertion, SQL, hosted or frozen-release change. **Simulation/candidate/hosted testing/deployment remain NO-GO.** The next explicit approval is the bounded public-proxy CONNECT correction and positive APIRequestContext diagnostic described in the new report.

## Latest result: C3.1 verification packet closed; connected browser gate failed

3 November 2026. The separately approved offline expansion resolves the earlier missing-test boundary: **133 verification inputs** now cover all 31 unit files, required fixtures and 27 read-only SQL references, outside the unchanged 137-file application payload. The original candidate manifest remains byte-identical. Offline manifest SHA-256: `0141b123935431fdb6dd9c8064fa60badb5c11e4ec268de45eb5767228dc57b0`.

The final disposable simulation passed **874 units / 31 files**, its webpack production build, strict application/verification TypeScript, 11 lint batches, 11 scoped formatting batches and production output/trace exclusion. The connected actual-handler/stateful-mock suite returned **43 passes / 12 browser `ERR_PROXY_CONNECTION_FAILED` failures, exit 1**. The required stop was honored: no retry, full Auth/public/homepage browser run or 30 touch repetitions followed. The API/model passes do not validate the failed UI journeys or hosted RLS.

The final tree is `test-results/auth-turn4hc31-727d0697-d0bd-4159-81a1-4a17189cdae6/`; durable receipts are in the corresponding `build/auth-offline-verification-4hc31/simulation-727d0697-d0bd-4159-81a1-4a17189cdae6/`. The server acknowledged natural cleanup and released ports. Earlier infrastructure failures and superseded trees remain retained. The final source is separate from the original checkout, with copied dependencies and no imported dependency result caches. Exact scope, hashes, isolation proof, failures, generated effects and next approval: [AUTH_RELEASE_VERIFICATION_PACKET_REVIEW.md](AUTH_RELEASE_VERIFICATION_PACKET_REVIEW.md).

**Complete simulation, official candidate, hosted testing and deployment remain NO-GO.** Phase B/C4 was not started. Next approval is a narrow local-only proxy diagnostic/configuration correction and new hash-pinned simulation; no application runtime change or assertion weakening is approved.

## Historical C3 preflight stop (preserved)

3 November 2026. **NO-GO: the required isolated full-unit test packet is incomplete.** No simulation source directory, application build, browser run or official candidate was created. Phase B / Turn 4H-C4 was not started. This is an input-scope failure, not a failing authentication assertion or a demonstrated application defect.

The attached authorization requires the **full unit suite against the isolated tree**, forbids copying development fixtures and unapproved migrations, and says:

> Do not add missing files from outside the reviewed manifest.

> Stop the entire workflow if [...] The simulation needs additional unreviewed source files.

The current manifest cannot satisfy all those requirements together. Copying the omitted tests and their dependencies, using the broad working tree as their fallback, or reporting only the selected tests as the full suite would bypass that boundary. No such workaround was used.

## Fresh integrity evidence

Evidence directory, containing receipts only:

`build/auth-release-simulation-4hc3/preflight-c3be1fef-0836-42a0-a2f5-ff72828dba0a/`

| Check                             | Actual result                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Proposed manifest                 | SHA-256 `eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13`, unchanged                                     |
| Build inputs                      | **137/137** exist, with matching SHA-256; no duplicate, escaping or linked input paths                                    |
| Verification inputs               | **46/46** match their pins; these include only **10 unit-test files**                                                     |
| Template references               | **3/3** match; no template installed or email sent                                                                        |
| Required base dependencies        | **26/26** match their recorded current hashes; overlapping entries are not additional build files                         |
| Runtime import scan               | No missing local static import/export or literal dynamic import in the 137-file set                                       |
| Selected verification import scan | No missing direct local module import within the selected build/verification/base/reference sets                          |
| Base                              | `668304208b077589d931d9109b26d511db26b85e`, tree `29156d0674d1b6205b49ee32e51b052215ba1dcb`                               |
| Frozen release                    | `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, tree `09c30f3b57935b11c84e6b4b728a47b4c0945928`; 169 tracked files; Git-clean |
| Protected artifact baseline       | **14,559** existing file/link entries: 14,556 files and three links                                                       |

Hashes were freshly calculated from local bytes. The TypeScript AST import scan is static preflight evidence; it does not prove compiler resolution, package dependency isolation, dynamic filesystem-read closure, route behavior or runtime security. No route is labeled newly verified by this turn.

The source/path and Playwright output validators were inspected: they reject broad/frozen input roots, traversal, links and unsafe cleanup leaves, and require explicit inputs. Their prior negative-test results remain historical evidence; no new validator test suite or Playwright configuration was executed. No test cleanup ran.

## Blocking test-packet gaps

### 1. The unit-test configuration is not selected

`vitest.config.mts` exists locally at SHA-256:

`0277ba80e7022b53a2112ac3f2bb37094d33a3b36b334c56f2b7e98756a6a3fb`

It defines the `@` alias, Node environment, `src/**/*.test.ts` discovery and mock restoration. It is absent from `buildInputs`, `verificationInputs` and `requiredBaseDependencies`. The current verification-input validator also permits only test/script and Playwright-config paths, so a revised packet would need an explicit, narrow configuration inclusion. No substitute config was generated and no parent-directory config was borrowed.

### 2. Twenty-one of the 31 repository unit-test files are omitted

The missing files, all under `src/tests/unit/`, are:

- `auth-api-harness.test.ts`
- `database-contracts.test.ts`
- `database-preflight.test.ts`
- `database-preparation.test.ts`
- `detail-navigation.test.ts`
- `env.test.ts`
- `feedback.test.ts`
- `home-planning.test.ts`
- `homepage-focus.test.ts`
- `identity-fixture-only.test.ts`
- `identity-validation-preparation.test.ts`
- `marketplace-comparison.test.ts`
- `marketplace-filters.test.ts`
- `marketplace-presentation.test.ts`
- `marketplace-readiness.test.ts`
- `marketplace.test.ts`
- `native-migration-plan.test.ts`
- `package-detail.test.ts`
- `supabase-check.test.ts`
- `supabase-clients.test.ts`
- `supabase-proxy.test.ts`

Their full paths and current hashes are recorded in `test-packet-gaps.json`. The prior **874/874 across 31 files** was broader-working-tree evidence from Turn 4H-C1.2. It is not an isolated simulation result. Discovering ten files in this packet would not rerun those 31 files.

### 3. Those tests require excluded source and file-read dependencies

The direct import scan identifies these 14 unique local module paths outside the selected sets:

| Area                                                  | Missing direct import targets                                                                                                                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketplace test fixtures                             | `src/components/dev/marketplace-fixtures.ts`, `src/tests/fixtures/detail-scenarios.ts`                                                                                          |
| Rich detail / future contracts                        | `src/components/packages/detail-presentation.ts`, `src/components/packages/detail-view.ts`, `src/features/inquiries/contract.ts`, `src/features/packages/supabase-contracts.ts` |
| Existing general Supabase clients                     | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`                                                                                                                      |
| Offline database / hosted-harness preparation helpers | `scripts/lib/auth-api-contract.ts`, `auth-api-http.ts`, `auth-api-snapshot.ts`, `auth-api-sql.ts`, `dev-target.ts`, `first-migration.ts`                                        |

This is the direct import gap, **not a complete transitive/file-read allowlist**. Examples of additional filesystem prerequisites are:

- `database-contracts.test.ts` reads all SQL files under `supabase/migrations/`.
- `database-preparation.test.ts` reads migration 002 and the pgTAP sources under `supabase/tests/`.
- `native-migration-plan.test.ts` reads the 001 ledger SQL and migration 001 source.
- `identity-fixture-only.test.ts` reads both identity suite SQL files as text.
- `auth-api-harness.test.ts` reads reviewed-identity/dashboard JSON and PowerShell/Node harness sources; it also starts the harness's offline `plan` command in a child process.
- The already-selected `auth-release-input.test.ts` reads the proposed manifest itself, so a future test packet must explicitly provide the pinned manifest as reference data without broad-root fallback.

Reading SQL for offline parsing is different from executing it, but it still requires copying additional, excluded inputs. The development fixture requirement directly conflicts with Phase A's copy exclusion. These sources were **not** copied, imported as a test fallback or executed. Runtime build inputs should remain unchanged while any future verification-only expansion is separately reviewed.

## Execution and isolation status

| Required Phase A activity                                   | Status this turn                                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| A1 integrity and input-scope inspection                     | Hash/path checks passed; full-unit packet completeness **failed**                    |
| A2 disposable source reconstruction                         | **NOT RUN**; no source copy or simulation directory                                  |
| A3 isolated compiler/route validation                       | **NOT RUN**; static runtime import scan only                                         |
| A4 isolated production build                                | **NOT RUN**; no build command or exit code                                           |
| A5 connected actual-handler tests                           | **NOT RUN**; no new assertion count                                                  |
| A6 browsers, responsive/accessibility, 30 touch repetitions | **NOT RUN**                                                                          |
| A7 unit/TypeScript/lint/format/build matrix                 | **NOT RUN** against an isolated tree                                                 |
| A8 preservation comparison                                  | Final result in `preservation-final.json`; no test-generated cache or server process |
| A9 simulation report                                        | This document, reporting the preflight stop                                          |
| Phase B production/security audit                           | **NOT STARTED**, as required after a failed Phase A gate                             |

The existing compatibility runner validates pinned input and test sources but executes reviewed tooling from its own workspace and uses parent-installed dependencies for its compatibility build. Its old results cannot establish independent simulated-source/tool isolation. No compatibility command was rerun and relabeled as a simulation. A future plan must specify the local installed dependency boundary and prevent configuration/source resolution from falling back to the parent checkout; no package fetching or installation occurred here.

No live credentials or private environment files were needed, read for configuration, copied or printed. The existing offline HTTP blocker and connected loopback-only provider remapping were inspected, but no new network-blocking execution test was run after the scope stop. There were **no hosted requests**. A future run still needs to demonstrate the full process/browser/child-process network boundary, not just rely on the presence of a preload file.

## Preservation and evidence limitations

`artifacts-before.json`, `source-before.json`, `git-before.json`, `preflight.json`, `test-packet-gaps.json` and `preservation-final.json` contain the local receipt details. The final receipt compares every baseline artifact/link and source hash; the only intended existing-source change is the new status entry in `PROGRESS.md`. The proposed manifest, application runtime, migrations, tests, configuration, root/frozen indexes and frozen tracked bytes remain unchanged. No TypeScript cache was generated or updated by a test/build in this turn.

The first local comparison script returned exit 1 and is retained in `preservation-after.json`: it incorrectly looked for `sha256` on the three template-reference records, which use `currentSha256`. Its independent source/artifact comparison showed no template or artifact changes. The final comparison uses the correct pinned field and checks the fresh baseline as well; this corrects receipt validation, not application files or assertions. Documentation formatting passed separately, exit 0. No application test result is inferred from either command.

The **14,559** baseline entries are the artifacts present at this task's start; this differs from the earlier task's 9,808 baseline because later retained files already exist. New receipts are outside that old baseline, in a fresh directory that no Playwright cleanup uses. No historical evidence was deleted or overwritten.

The earlier default-Playwright-output incident remains a limitation: tracked frozen files were reconstructed from retained Git/index data, but lost ignored receipts, original manifests, screenshots and caches **were not recovered**. Neither today's hashes nor the preserved post-recovery artifacts establish recovery of those lost files.

## Decision and exact next authorization

**Disposable simulation: NO-GO. Official candidate creation: NO-GO. Hosted testing and deployment: NO-GO.** The blocker is the mismatch between the approved verification packet and the newly required isolated full suite; it does not authorize runtime changes.

Before retrying, approve a **local-only verification-manifest reconciliation** that:

1. Reviews and pins `vitest.config.mts`, all 31 unit files and their complete transitive imports and filesystem references.
2. Explicitly decides whether excluded development fixtures, rich-detail sources and SQL/harness references may enter a separate offline **test-only** packet. They must remain outside application build/upload inputs, and SQL must never execute against a hosted database.
3. Defines and validates isolated dependency/configuration resolution, including any narrow test-validator/config changes needed. No broad-working-tree fallback or silent fetch is acceptable.
4. Produces a revised hash-pinned manifest for review before retrying the simulation.

Alternatively, explicitly revise the requirement to a defined release-scoped unit suite and document the excluded broader tests as a separate gate. The smaller suite must never be described as the previous full 874-test run. No such requirement change is assumed here.

No commit, tag, push, official candidate, upload, deployment, hosted operation, account/email/password operation or hosted setting change occurred. `AUTH_PRODUCTION_READINESS_REVIEW.md` was deliberately not created because Phase B was not authorized to proceed after this failed gate.
