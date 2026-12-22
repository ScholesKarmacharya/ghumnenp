# Turn 4H-C3.1 — offline verification packet and stopped simulation

3 November 2026. **Packet dependency closure passed; complete simulation remains NO-GO.** The final isolated tree passed all 874 unit tests, its production build, both TypeScript checks, lint and scoped formatting. Connected Auth returned **43 passes / 12 browser transport failures, exit 1**. The stop condition was honored: no retry, remaining browser run, touch repetitions, official candidate or production-readiness phase followed that failure.

No application runtime, database, hosted configuration or frozen-release source was changed. No hosted request, real user, email, password change, migration, commit, tag, push, upload or deployment occurred. Mock evidence does not verify hosted Auth, email delivery, signed-JWT/Data API authorization or RLS.

## Two manifests and complete inventory

| Manifest                                          | Scope and SHA-256                                                                                                                                                                       |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_RELEASE_CANDIDATE_MANIFEST.json`            | **Unchanged**, including its existing verification section; application build inputs remain exactly **137**. SHA-256 `eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13` |
| `AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json` | New, separate **133-input** offline packet, **87 additions** to the prior 46 verification inputs. SHA-256 `0141b123935431fdb6dd9c8064fa60badb5c11e4ec268de45eb5767228dc57b0`            |

The offline manifest records every admitted path, exact byte hash/size, classification, import edges and dependency reasons. All 46 earlier verification inputs are retained unchanged. `applicationReferences` records the 137 application files separately; they are not additions to the build payload. `admission-review.json` records all 87 additions with hashes and the classifications/exclusions of existing source paths. Unenumerated files are excluded; there is no directory-copy fallback for source.

| Classification             | Count / treatment                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application build input    | 137 unchanged files in the application root                                                                                                                       |
| Offline verification input | 103, including all **31 unit files**, original `vitest.config.mts`, test/configuration utilities, static JSON/HTML references and required non-production modules |
| Test-only fixture          | Three: `src/components/dev/marketplace-fixtures.ts`, `src/tests/fixtures/detail-scenarios.ts`, `src/tests/fixtures/local-server-child.mjs`                        |
| SQL reference              | 27: nine migration sources, 13 preflight files, one ledger source, two pgTAP suites and two identity suite sources; **text/parsing only**                         |
| Excluded                   | Private env/link/backup material, historical evidence, development preview routes, all unenumerated source, live commands and production upload contents          |
| Unresolved                 | No unresolved static local import in the admitted closure; dynamic filesystem references were explicitly inventoried and exercised by the full unit run           |

The nine SQL migrations in the verification packet do not enter the application root and were never sent to PostgreSQL. pgTAP assertions were not executed. Existing offline tests inspect their syntax, hashes and contract text. Likewise, the PowerShell Auth harness is read only as text. Its Node driver is permitted solely with the offline `plan` argument; the test process rejects other driver arguments and non-Node executables.

Required non-production modules such as rich-detail projections, inquiry/Supabase contracts and general Supabase clients are included only where an existing test imports them. This is not authorization to activate those features. No substitute marketplace fixture, package, agency, price or policy was fabricated.

## Admission and isolation controls

- Existing synthetic accounts use inert fixtures; the reviewed Auth JSON contains configuration/catalog metadata rather than customer-record exports. No `.env`, CLI link, database password, live API key or private backup is admitted. Pattern inspection supplements source/dependency review; it is not a universal secrets detector. Known invalid `sb_secret_…` literals in existing negative unit tests were explicitly reviewed as inert rather than silently suppressing a potential real-secret match.
- Every selected source is checked for exact SHA-256, duplicate/case-aliased paths, traversal and linked input paths. Installed dependency versions match the pinned `package.json`; local dependency files are copied, never installed or fetched. The final copy contains **22,905 files** and excludes `.vite`, `.vite-temp` and `.cache` source caches.
- Application source is copied once. Verification-only files are staged outside it. Static file-read references in the verification tree are internal **hardlinks to that disposable application source**, not to the original checkout. Unit module resolution directs admitted application imports to the application root and test-only imports to the verification root; unknown local imports fail. Inode/hash checks establish that static-read mirrors refer to the same isolated files. No original source is hardlinked.
- The application has one internal `node_modules` junction to the disposable dependency copy. It does not point to the original or frozen checkout. Dependency copies, reference hardlinks and generated files are documented separately from the 137 source inputs.
- Node nonloopback socket/TLS/DNS/UDP access is blocked. Unit subprocess containment is injected even when a test replaces its environment. Non-Node shell commands and non-plan Auth harness commands are denied. Three additional containment probes passed, including a child with an empty supplied environment; they are not added to the 874-unit total.
- Playwright uses explicit source/application roots, hash-validated inputs, fresh guarded output leaves, zero retries, disabled service workers and owned IPC shutdown. Browser execution uses denied external DNS and, for canonical HTTPS tests, a loopback-only CONNECT proxy. The connected browser transport failed as described below; its failure is not evidence that the complete browser boundary/journeys passed.
- Builds omit public keys, passwords and mock configuration; dynamic server tests inject inert configuration only at execution time. Production output scanning and trace checks are independent of mocked assertion results.

## Final disposable source and evidence

Container:

`test-results/auth-turn4hc31-727d0697-d0bd-4159-81a1-4a17189cdae6/`

Verification root: `verification/` within that container.

Application root, relative to the verification root:

`test-results/auth-turn4hc2-78b96d6d-591f-4e1f-8fd7-2436ac913970/site/`

Durable evidence:

`build/auth-offline-verification-4hc31/simulation-727d0697-d0bd-4159-81a1-4a17189cdae6/`

`copied-inputs.json` records all **270 source copies** (137 + 133); dependency copies and application reference hardlinks are separate. `simulation.json` pins both manifests and labels this disposable, not official. Initial task baselines are under `build/auth-offline-verification-4hc31/task-7e11f042-aaff-4839-a474-d2811e941fa6/`.

Commands run the **staged** `scripts/run-auth-offline-simulation.mjs`, with the absolute `simulation.json` and one explicit mode. Each records exact arguments, cwd, environment variable names, real status and logs under a fresh evidence subdirectory. There is no credential inheritance or implicit working-tree test fallback.

## Actual final-simulation results

| Check                                       | Result / receipt                                                                                                                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Production build                            | **PASS, exit 0**, Next 16.3.8 `next build <application-root> --webpack`; `build-da368d5b-0717-4411-99c9-04888b9b7d6b/`                                                                     |
| Route compilation                           | `/`, `/packages`, all requested traveler/Auth routes, account/profile handlers, public unavailable comparison/detail and session proxy compiled; compilation does not prove browser access |
| Full unit suite                             | **874 passed, 31 files, zero failures/skips, exit 0**; `unit-dabb8662-609c-42e7-8e44-98650dfb6496/`                                                                                        |
| Strict application TypeScript               | **PASS, exit 0**, incremental output disabled                                                                                                                                              |
| Strict verification TypeScript              | **PASS, exit 0**, incremental output disabled                                                                                                                                              |
| Lint                                        | **PASS**, all 11 path batches exit 0; no files omitted to evade Windows argument limits                                                                                                    |
| Scoped code formatting                      | **PASS**, all 11 batches exit 0; existing unrelated historical documents are outside this scope                                                                                            |
| Production output/trace boundary            | **PASS, exit 0**; 23 trace files / 3,394 entries; zero outside/unadmitted targets and zero fixture/private-credential/SQL-reference markers; no `.env` file                                |
| Additional containment probes               | **Three passed, exit 0**: environment-replacing Node child blocks TCP/TLS/DNS; shell execution denied; non-plan dual-use driver denied                                                     |
| Connected actual-handler/mock suite         | **43 passed / 12 failed / zero skipped or flaky, exit 1**; `connected-47e40a65-5a3a-4785-9fd9-ff00da118de8/`                                                                               |
| Auth/public/homepage full browser suite     | **NOT RUN** after the connected failure                                                                                                                                                    |
| Browser Production fixture-exclusion checks | **NOT RUN**; static build/output exclusion passed separately                                                                                                                               |
| Thirty original touch-focus repetitions     | **NOT RUN** after the stop; prior 30/30 is historical, not this simulation                                                                                                                 |
| Responsive/enlarged-text browser matrix     | **Incomplete**; the four connected viewport cases failed at navigation before validating layout                                                                                            |
| Documentation/manifest formatting           | Recorded with the final completion receipt                                                                                                                                                 |

The build deliberately uses webpack and a test-only `NEXT_PRIVATE_OUTPUT_TRACE_ROOT` boundary supported by the **inspected, pinned Next 16.3.8 config loader**. It leaves `next.config.ts` unchanged. This is local test infrastructure, not proposed Production configuration or proof of an independent default-Turbopack build. Future Next version changes require re-review of this internal environment option. The final build did not use a previous `.next` output.

## Connected failure and stop

All 12 unexpected results fail at `page.goto()` with **`net::ERR_PROXY_CONNECTION_FAILED`**. They include the three UI journeys, two permitted login destinations, in-flight logout, multi-tab/foreground behavior and four viewport cases. Their API-request counterparts and other handler tests account for the 43 passes. No failed profile-ownership or credential assertion was established by these navigation failures; nor were the failed UI journeys verified.

The server lifecycle receipt reports readiness on ports 3133/3134/3132/3135, then acknowledged natural exit 0 and released ports. The browser DNS rule currently excludes `localhost` but not the proxy's numeric `127.0.0.1` address. Its interaction with Chromium proxy resolution is the leading infrastructure explanation; **it has not been experimentally confirmed**. The 43 handler successes show the local server/model was functioning, not that Chromium could reach it.

No retry, resolver-rule change or browser substitute was made after this failure. `browser-results.json`, `failure-summary.json`, logs and lifecycle evidence are retained. Next approval should permit a narrow loopback-only browser/proxy diagnostic and, if confirmed, an explicit loopback-address exclusion that preserves external blocking. Tests, accessibility assertions, Auth policies and application runtime must remain unchanged.

## Retained preparation failures and deviations

These are not erased or counted as passing final simulation runs:

1. Inventory initially rejected existing synthetic invalid-secret literals. Source inspection confirmed the named inert negative-test values; only those exact test literals receive a reviewed exception. No real credential was accepted.
2. Preliminary lint caught one unused import in new tooling, which was removed before the final packet.
3. Simulation `de137add-dbac-4bde-bc4e-b163110af5dd` stopped before assertions: Vite's Windows drive-mapping probe received a synchronous shell denial. The guard now denies through the async callback, allowing Vite's existing fallback; **no shell probe executes**.
4. Simulation `aeb52ad6-4be0-43b3-b1c5-9ebb9fd0901f` passed 874 units and a build, but lint could not spawn because the 38,727-character command exceeded Windows limits (`ENAMETOOLONG`). Its initial build tracing also included the original checkout's `package.json`. Those are not accepted isolation results. Tooling now batches every lint/format path and pins the tracing boundary, rejecting unadmitted trace targets.
5. Simulation `a2d6398c-441c-4f98-93ef-da322ac86802` was staged but not tested; `28c5ec44-35ed-4847-a8e1-c8d4035cf045` built but was superseded before tests. Early dependency copies included one generated `.vite` result-cache JSON. The final staging explicitly excludes generated dependency caches; none is used as final evidence. Earlier copies remain retained, not deleted or falsely described as clean inputs.
6. The final simulation's connected suite failed as above. Its partial passes do not supersede the stop or permit remaining phases.

## Preservation and generated effects

The fresh task baseline is **14,566 existing artifact/link entries**, including the seven receipts added by the previous preflight. It is distinct from both earlier 14,559 and 9,808 baselines. Final comparison is recorded in `completion-preservation.json`: original application inputs/manifest, runtime, migrations, frozen tracked files/index and existing artifacts must match. Only the two authorized existing documentation files are expected to change.

New disposable trees, copied installed dependencies, local ephemeral TLS, browser output, TypeScript declarations, `.next` caches and fresh Vitest caches remain retained. These are generated verification effects, not production payload. No recursive deletion or broad process termination was used. The connected server's cleanup acknowledges success despite the assertion runner's nonzero status.

The previous artifact-loss incident remains accurately recorded: Git/index reconstruction recovered the frozen tracked files; lost ignored receipts/manifests/screenshots/caches **were not recovered**. New preservation checks do not establish their recovery.

## Exact authored changes and next gate

New files:

- `AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json`
- `AUTH_RELEASE_VERIFICATION_PACKET_REVIEW.md`
- `scripts/prepare-auth-offline-simulation.mjs`
- `scripts/run-auth-offline-simulation.mjs`
- `scripts/lib/offline-verification-input.mjs`
- `scripts/lib/offline-verification-input.d.mts`
- `scripts/lib/offline-verification-network.mjs`
- `vitest.auth-offline.config.mts`
- `playwright.auth-offline.config.ts`

Updated existing files: `AUTH_RELEASE_SIMULATION_REVIEW.md` and `PROGRESS.md`. All other effects are new receipts/disposable outputs under the two task-specific build/test namespaces. The application candidate manifest itself is unchanged.

**Offline packet closure: PASS. Complete disposable simulation: FAIL/incomplete. Official candidate creation: NO-GO. Hosted testing: NO-GO. Deployment: NO-GO.** No Phase B/C4 production audit was started.

**Next explicit authorization:** local-only diagnosis/fix of the isolated Chromium-to-loopback proxy configuration, preserving network blocking and all assertions; review/hash-pin the resulting test-only packet revision; then perform a fresh complete simulation, including all connected/UI, public, fixture-exclusion and 30 touch-focus checks. This does not authorize runtime changes, an official candidate, Git writes, hosted testing or deployment.
