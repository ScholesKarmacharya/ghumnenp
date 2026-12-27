# Turn 4H-B.1 — local test infrastructure stabilization

Date: 2026-11-03, Nepal. **Full validation is not reliably green.** Fixture and runner fixes are implemented locally, but an independent homepage touch-focus failure remains. No application runtime change, hosted request, real account/email, database write, migration, push, deployment or release preparation was performed. Hosted Auth/API behavior remains unverified and deployment remains **NO-GO**.

## Test-artifact deletion incident and recovery

During this task I created an isolated negative Playwright configuration without an explicit `outputDir`. Playwright's default cleanup removed the workspace's **entire `test-results` tree**, including the frozen Auth checkout directory and previous ignored evidence. This was my mistake. It was not authorized cleanup and must not be presented as normal test maintenance.

The Git commit, branch, retained worktree index and Git objects were outside that tree and survived. I restored the frozen checkout from the retained index and committed blobs, reproducing indexed byte lengths/line endings. All **169 tracked files** were restored; the checkout was Git-clean at **ad0eaced8b15e5edeb2ab175b98b283f93252da5**. The retained index SHA-256 was identical before and after recovery: **c31eb1d009bd3149f8b74b372b0b4988c37f5491db8f4985e89f2c4f338f29bb**. No staging, commit, branch change, reset, push or remote action occurred. This is recovery of the existing checkout, not a new release candidate. Do not describe the checkout directory as untouched.

Ignored historical receipts, manifest/payload exports, screenshots, isolated copies, caches and the original task-start hash snapshot could not be recovered. The former complete inventory is unavailable. Historical test results in existing documents remain historical records, but their deleted ignored evidence cannot now be independently re-inspected. The approved manifest's historical SHA is recorded in prior documentation; its original JSON file is unavailable and was not reconstructed or reverified. Committed source identity is independently recoverable from Git. No restoration claim is made for ignored files. The cleanup target was inside this workspace; no external backup was written or revalidated and no hosted state was touched.

Durable new evidence is stored under ignored **`build/test-infrastructure-4hb1`**, outside Playwright's output tree. It includes `frozen-worktree-recovery.json`, a separately labeled 156-path runtime/migration recovery checkpoint, diagnostic results and new test logs. The lost starting snapshot means there is no end-to-start whole-tree hash attestation for this task; patch review and the later runtime checkpoint have that explicit limitation.

Prevention now runs **while loading every root Playwright config**, before Playwright cleans output. `testOutputDir()` permits only dedicated suite `browser`/`connected` leaves, rejects workspace/test-results roots, parent directories, frozen checkout paths, isolated `site` directories and paths through links. The shared command runner additionally requires an explicit guarded `--output` for Playwright and validates every override before spawning it. This second guard protects temporary configs even if their own output setting is omitted. Output deletion is never used to clean a release worktree. Unit regressions exercise these boundaries.

## Marketplace fixture failures

The seven exact cases in `src/tests/unit/detail-navigation.test.ts`, under **detail public projection and comparison eligibility**, are:

- `fails closed for detail-draft`
- `fails closed for detail-paused`
- `fails closed for detail-archived`
- `fails closed for detail-inactive-agency`
- `fails closed for detail-expired-subscription`
- `fails closed for detail-unapproved`
- `fails closed for detail-strict-policy`

Every case requires the full result **`{ item: null, selected: [], related: [] }`**. Each failed independently in a fresh Vitest process. The group also failed with shuffled ordering under both `NODE_ENV=test` and `NODE_ENV=production`. This is not a test-order, clock or Production-exclusion problem.

The current basic `demoRepository(mode)` recognizes only `error`/`empty`. Passing any of the seven names silently returned ordinary published, eligible candidates. An older isolated development snapshot contained explicit scenario transformations, establishing that the test's expected scenario inputs previously existed. Its ignored copy was subsequently lost in the incident above; the inspection is recorded in this conversation. The current fixture is untracked and there is no Git history attributing when or why the transformations disappeared. Do not invent a removal commit or author.

The fix is an explicit **test-only** `detailScenarioRepository()` with typed scenario names. It supplies draft/paused/archived states, inactive agency, subscription end at the fixed clock boundary, unapproved revision and strict reconfirmation inputs. The extended-policy positive control now uses a genuinely old reconfirmation date, succeeds with the repository's 60-day policy and fails with the default 30-day policy. The original seven fail-closed assertions are retained. No production eligibility logic, repository contract, pricing, navigation, comparison or development preview runtime was changed. The basic development preview's unimplemented stress-mode names remain outside this unit-fixture repair; their future restoration would require its own approved scope.

## Windows runner lifecycle and exit codes

A controlled diagnostic ran one passing browser case through the previous runner. Playwright 1.63's web-server plugin launches its command with `shell:true`; its installed implementation explicitly rejects graceful Windows shutdown and falls back to `taskkill /T /F`. The diagnostic captured **taskkill exit 1 / `ERROR: Access denied`**. The server remained alive and Playwright waited after the assertion. Stopping only that identified owned listener let Playwright finish with **exit 0**. This isolates server process-tree cleanup from assertion/worker failure. Diagnostic files from this first inspection were lost in the artifact incident; the tool output remains recorded.

PowerShell also treats native stderr as an error stream when commands are redirected. Workspace/color warnings can therefore produce a failing wrapper outcome independent of the native Playwright code. The replacement captures native diagnostics, writes them to stdout and preserves the actual numeric exit status. It never changes an assertion or cleanup failure into success.

Five Auth regression configurations and the connected configuration now start a **directly owned, shell-free Node child** through global setup. The actual production Next request handler remains in use. IPC readiness binds the expected ports and a per-run ID. Teardown closes listeners, awaits socket close events, awaits application cleanup, receives a successful acknowledgement, observes natural process exit 0 and verifies port release. There is no unconditional success timer or `process.exit(0)`. Missing acknowledgement, unexpected exit, cleanup rejection, startup/cleanup timeout and port collision are failures. On timeout only the direct child handle owned by this runner is reaped; no process enumeration, broad kill or unrelated listener termination is used. Existing servers are never reused.

The connected broker's old HTTP shutdown operation and success-timeout fallback were removed. Its model/HTTPS/tunnel/health resources use the same verified IPC lifecycle. Operation-specific Auth transports and application cookies/policies were not modified.

Negative end-to-end runner probes establish the actual Playwright exit contract, separately from application tests:

| Controlled probe                                                    | Expected and observed exit |
| ------------------------------------------------------------------- | -------------------------- |
| Passing assertion, successful cleanup                               | 0                          |
| Intentionally failing assertion, successful cleanup                 | 1                          |
| Passing assertion, cleanup rejects                                  | 1                          |
| Passing assertion, cleanup acknowledgement missing                  | 1                          |
| Passing assertion, server exits 7 despite a success acknowledgement | 1                          |

These deliberate negative probes are not unexplained application failures and are not added to passing Auth journey counts. The 25 infrastructure unit cases also cover open sockets, port conflicts, timeout reaping, command exit propagation and safe output paths.

## Reduced-motion assertion

The historical assertion counted `running` animations at an arbitrary instant. Read-only diagnostics in Turn 4H-B found pending **0.01ms** CSS transitions that all settled to zero. The problem is a rendering-lifecycle race in that assertion; no sustained reduced-motion accessibility violation was demonstrated by those transitions.

The revised assertion checks every active effect **before waiting**: finite active duration at most the existing 0.01ms budget, no positive delay/end delay and no slow playback. It awaits actual completion and rendering frames, requires two idle frames under a bounded deadline, then still requires zero running/pending effects. Hero animation, transform, focus and highlight checks remain. There is no arbitrary sleep, CSS override, first-element selection, test retry or removed accessibility assertion. Negative browser cases prove that long, delayed, infinite and never-finishing effects are rejected and that the reduced-motion media preference is required.

The focused group is seven cases: the existing homepage reduced-motion case plus six new assertion checks. It passed **70/70 across ten repetitions, exit 0**. This establishes only those tested behaviors; it does not resolve unrelated touch-focus behavior or replace manual accessibility testing.

## Independent homepage blocker — runtime approval needed

The first broad 157-case run returned **exit 1: 152 passed, five failed**. Auth/public and the six infrastructure cases passed; homepage had 20 passes and five failures: sticky navigation, touch Find My Trip focus, 1440px enlarged-text reflow, automated accessibility navigation and screenshot navigation. Four failures timed out awaiting `networkidle`; the touch case encountered duplicate streamed `#finder-title` elements while waiting for focus. This run overlapped the artifact incident and is retained as failed, not discarded or relabeled as green. Exact causes of all network-idle timeouts are not established.

A fresh, passive eight-run touch diagnostic after recovery isolated the focus concern. **Seven runs acquired focus; one did not**, despite an idle network, one heading, hash `#trip-finder` and three seconds of observation. A different successful run temporarily had two streamed headings and later returned to one with correct focus. Thus transient duplicate selectors explain some timing failures but do **not** establish that the persistent missed focus is solely a selector problem. The diagnostic installs observers only; it does not force focus, alter DOM or change application behavior.

The touch assertion remains unchanged. No `.first()`, visibility filtering, test skip, weaker focus condition or homepage runtime patch was applied. **Separate approval is required** to investigate and fix the interaction between `src/components/home/home-enhancements.tsx` and `src/components/layout/site-navigation.tsx`: preserve same-document navigation through hydration/streaming, coordinate planner focus with mobile-menu closure and target the current live heading. A possible native-anchor treatment for genuine same-document links should be reviewed against canonical queries, keyboard behavior and progressive enhancement before implementation. No specific runtime remedy is claimed verified yet.

## Validation and evidence

- **Full unit suite: 823/823, exit 0, three runs.** Two used shuffled order with seeds 411 and 927. This includes **182 marketplace cases**, **452 Auth-related cases** (including the held hosted-harness unit tests), and **25 new infrastructure cases**. The prior focused traveler Auth subtotal of 403 is a subset, not an additional count.
- **Connected Auth: 53/53, exit 0, two complete independent repetitions**, no retries/skips. Exact HTTP-handler/provider-model evidence remains distinct from hosted Supabase behavior.
- **Reduced-motion group: 70/70, exit 0, ten repetitions** of seven distinct cases.
- **Auth/public browser assertions: 126/126, exit 0, two complete repetitions**, including the Production fixture-exclusion cases. Both runs ended through acknowledged cleanup and port release, without manual server termination.
- **Clean homepage repeat: 25/25, exit 0.** The earlier broad run remains **152 passed / five failed, exit 1**, and the fresh touch diagnostic remains seven successful handoffs/one missed handoff. A later passing run does not resolve that intermittency or justify weakening the assertion.
- **Final strict TypeScript, zero-warning lint, changed-file formatting and network-blocked isolated production build passed.** TypeScript, lint and build each returned exit 0. Remaining warnings are diagnostic workspace-root/color warnings; suppression is not used to declare success.

Final protection inspection matched all **156 runtime/migration checkpoint hashes**. All **169 recovered frozen files** still match their recovery receipt, its retained index is unchanged, Git reports clean at the approved commit, and all **18 committed payload files match their raw committed blobs**. That verifies the recovered source; it does not recover or reverify the lost original approved-manifest JSON. No test listener remained on ports 3126/3132–3135 at final inspection.

Evidence: `build/test-infrastructure-4hb1/unit-repeats.json`, `unit-scopes.json`, `connected-repeats.json`, `motion-repeat.json`, `negative/results.json`, `homepage-focus-diagnostic.json`, recovery/checkpoint receipts and captured command logs. Passing repeated cases are not counted as new distinct tests. The old test-results evidence was lost; new receipts do not recreate it.

Windows later rejected new sandbox processes with **CreateProcessWithLogonW error 1909**. Existing sessions could still finish. Separately approved local commands outside the blocked sandbox were used to collect results and complete remaining checks. No Windows account settings or global Git configuration were changed. Read-only Git inspection under the different Windows identity uses a command-local safe-directory declaration for the known recovered checkout, never a global trust change. The sandbox-account issue remains an environment limitation.

## Exact authored file scope

Existing test/runner/config files modified (18):

- `playwright.account.config.ts`
- `playwright.auth-integration-fixes.config.ts`
- `playwright.auth.config.ts` — output guard only
- `playwright.config.ts` — output guard/leaf only
- `playwright.connected-auth.config.ts`
- `playwright.login.config.ts`
- `playwright.recovery.config.ts`
- `playwright.signup.config.ts`
- `scripts/test-account.mjs`
- `scripts/test-auth-integration-fixes.mjs`
- `scripts/test-connected-auth.mjs`
- `scripts/test-login.mjs`
- `scripts/test-recovery.mjs`
- `scripts/test-signup.mjs`
- `scripts/serve-connected-auth.mjs`
- `src/tests/unit/detail-navigation.test.ts`
- `src/tests/e2e/homepage.spec.ts` — reduced-motion assertion only
- `scripts/stop-connected-auth.mjs` — removed; the old broker shutdown path is superseded by owned IPC

New test infrastructure and fixtures (10):

- `scripts/lib/local-test-server.ts`
- `scripts/lib/run-local-node.ts`
- `scripts/lib/playwright-output.ts`
- `scripts/serve-auth-test.mjs`
- `scripts/setup-auth-test-server.mjs`
- `src/tests/fixtures/detail-scenarios.ts`
- `src/tests/fixtures/local-server-child.mjs`
- `src/tests/unit/test-infrastructure.test.ts`
- `src/tests/e2e/helpers/reduced-motion.ts`
- `src/tests/e2e/test-infrastructure.spec.ts`

Documentation: this report, `PROGRESS.md` and a historical-evidence note in `AUTH_CONNECTED_FLOW_TEST_REVIEW.md`. These are **31 authored paths**, including one deletion. Generated Next declarations/build output and the recovered frozen checkout are separate filesystem effects, not a new commit payload. The original generated `next-env.d.ts` byte snapshot was lost; route type generation ran and its earlier-byte identity cannot be attested. No application runtime edit was authored. The recovered runtime/migration checkpoint is checked separately at completion.

## Decision and next approval

**Infrastructure-only fixes are locally validated within the recorded scope; full project stability and deployment remain NO-GO.** Historical artifact loss and the blocked Windows sandbox identity remain explicit limitations. Do not infer hosted security, recovery, password policy or release readiness from these mocks.

Stop before any runtime fix. The exact next requested approval is a **local-only homepage touch-focus investigation/fix** limited to the two named components and isolated regression tests, preserving all focus/accessibility, canonical-navigation, responsive and reduced-motion requirements. It must not authorize Auth changes, hosted operations, migrations, release preparation, commits, pushes or deployment.
