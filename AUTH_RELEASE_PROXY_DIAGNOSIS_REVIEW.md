# Turn 4H-C3.3 — owned HTTP CONNECT fixed; homepage history gate blocked

3 November 2026. **The six HTTP APIRequestContext failures are fixed without application changes.** The fresh complete browser run returned **167 passed / one failed**. The remaining homepage history-restoration case also failed in one separately retained, unchanged-test diagnostic. A runtime correction is outside this turn's authorization, so no homepage change, suite retry, 30-touch repetition set or conditional production-readiness audit followed that investigation.

## CONNECT root cause and bounded correction

The installed Playwright agent uses CONNECT even for an HTTP APIRequestContext target. The public proxy's previous unconditional 403 prevented those requests reaching Next; the application was not producing the six unexpected 403 responses.

The public proxy now accepts only the **literal** authorities `localhost:3126` and `127.0.0.1:3126`. It never resolves or connects to a request-derived host: its upstream is always numeric `127.0.0.1:3126`. Admission additionally requires:

- Explicit strict/offline run mode and a valid owner UUID delivered by the private parent IPC launcher.
- An active parent IPC channel and unchanged owner/process identity.
- A source root matching the launcher's expected real application root, both at startup and at admission.
- The same process's HTTP server object still listening on the expected IPv4 address/port.
- A loopback peer and a run not stopping/disconnected. Shutdown disables admission before closing resources.

Upstream tunnel sockets, downstream sockets, errors, client closure and CONNECT head bytes are handled by the owned lifecycle. No arbitrary service lookup, port range, DNS alias, general CONNECT forwarding, application Auth bypass or global-network exception was added. Source/IPC ownership scopes activation and target selection; this is a trusted local test harness, not per-client authentication or an OS security sandbox. Application authorization remains independent.

## Focused network/ownership regression evidence

Passed diagnostic tree: `auth-turn4hc33-afac9dd9-080b-4217-bc50-22245bda6503`.

Receipt: `build/auth-http-connect-4hc33/simulation-afac9dd9-080b-4217-bc50-22245bda6503/diagnostic-61daab9a-389c-4788-b30b-93771e9c6f2b/`.

- **14 actual APIRequestContext handler responses** across HTTP and canonical-HTTPS proxy modes: exact 200/401/405/303 outcomes, owned-server markers and canonical redirect destinations.
- **23 invalid/unrelated CONNECT authorities denied**, covering wrong local ports, unrelated test services, private networks, external/Supabase hosts, DNS/address aliases, userinfo, malformed authorities and alternate port syntax.
- Browser navigation works in both modes. Existing external HTTPS, Supabase, unauthorized IPv4/IPv6 port and invalid-proxy checks pass; the owned negative listener receives **zero requests**.
- Two expected-failure subprocesses preserve **exit 1**: unhandled network denial and server startup without its required owner IPC. Their negative logs are retained, not relabeled as successful process exits.
- The inert header canary is absent from captured diagnostic output. No real credentials, token-bearing URL, account or email is used. No success-response interception replaces application handlers.

There are **60 diagnostic records**, including intermediate transport records; these are not 60 extra unit tests. The network packet ran against a separate hash-identical disposable application and verification source. Full-simulation unit tests also exercise the existing network-containment regressions.

The first new diagnostic, `simulation-3753596f-4d51-490b-8ec5-0b6e3d14b01a`, failed because the new probe expected an absolute Location on canonical HTTPS. Next emits a relative same-origin Location there. The corrected diagnostic checks the exact resolved canonical destination for HTTPS while retaining the exact absolute Location check for local HTTP. All existing Auth tests and redirect allowlists are unchanged. That failed diagnostic remains retained; it is not counted as a passing run.

## Pinned source and fresh simulation

Application manifest stays byte-identical at **137 build inputs**:

`eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13`

Offline verification manifest stays at **136 inputs**, repinned only for reviewed tooling changes:

`df04d9cc40608fa4231fbcd647e1805f13e442f657160aa3f55da97507e2b830`

Fresh full-simulation container: `test-results/auth-turn4hc33-5e1c89bb-84db-4888-a439-aff64364e22a/`.

Verification root is its `verification/` child. Application root relative to verification:

`test-results/auth-turn4hc2-59100b1d-5ab6-4f10-9a9e-cb84667f2f16/site/`

Durable receipts: `build/auth-http-connect-4hc33/simulation-5e1c89bb-84db-4888-a439-aff64364e22a/`.

The 137 application files and 136 verification files are individually copied/hash-checked, with internal application-reference hardlinks, a separate local dependency copy and no broad-worktree source fallback. SQL/fixtures remain verification-only. No private environment, historical cache or credential file is an application input.

| Required check                               | Actual result                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Clean isolated webpack production build      | **PASS, exit 0**; `build-942887c4-caec-43de-8eef-54684caef9ba/`; requested routes compile, no build warning                           |
| Strict application / verification TypeScript | Both **PASS, exit 0**                                                                                                                 |
| Lint / scoped source formatting              | All **11 lint batches / 11 formatting batches** exit 0; `static-b0580540-07bb-45c8-96ec-2d75cc76dd31/`                                |
| Full unit suite                              | **874 passed / zero failed / zero skipped**, 31 files, exit 0; `unit-f24bb018-b533-43c6-919b-ecc50f7c357d/`                           |
| Connected actual-handler/stateful-mock suite | **55 passed**, zero failed/skipped/flaky, exit 0; `connected-110d3e77-5f1d-4c76-93fd-83cde25803e2/`                                   |
| Complete Auth/public/homepage browser suite  | **167 passed / one failed**, zero skipped/flaky, exit 1; `browser-61d41c4f-a141-496d-8fe0-8d268db800fc/`                              |
| Six formerly blocked HTTP API tests          | All passed in that complete browser run, with original expected statuses                                                              |
| Original homepage touch case                 | Passed once within the 25-case homepage file; the separate **30 consecutive repetitions were NOT RUN** after the out-of-scope blocker |
| Production marketplace browser exclusions    | All 15 search/comparison/detail Production cases passed; inventory and fixtures remain unavailable/excluded                           |
| One unchanged focused history diagnostic     | **Failed, exit 1**, retained trace; not a full-suite retry or superseding pass                                                        |
| Post-failure read-only output/trace scan     | **PASS, exit 0**; `verify-8799b7cc-6fd2-44dd-8077-5cb0318aa47a/`; part of preservation, no new browser/Auth operations                |
| Conditional readiness audit                  | **NOT STARTED** because the complete simulation is not green                                                                          |

Exact commands, source roots, environment variable **names**, output locations and actual exit codes are in the per-run receipts. The build uses the previously inspected pinned Next 16.3.8 webpack/tracing-root test controls, without changing application configuration. Five known historical document-formatting failures remain outside task scope; no whole-repository formatting pass is claimed.

## Remaining blocker: history URL restores but homepage does not

The sole full-run failure is:

`homepage-focus.spec.ts` — **unmount removes the handoff listener and cannot focus a detached planner**.

The first portion passes: navigating from the planner to packages removes its listener, and dispatching a planner event cannot focus a detached heading. After browser-back, the URL matches the homepage but the listener count remains zero for the original five-second assertion. The retained error-context DOM shows **the marketplace page still rendered**, not the homepage. This is not merely a selector-count mismatch.

One explicitly announced focused diagnostic ran the **unchanged original test** with retries zero and a retained trace, under a fresh guarded output leaf. It failed again (**0 passed / one failed, exit 1**). Its receipt is `history-diagnostic-42777e66-f1e4-4c18-8333-229b4d405a63/`. No full suite was retried.

Trace inspection verifies 37 timed network records, the last request starting at 3355.047ms, and browser-back starting at 3388.662ms. **No network request occurs after back.** The client-side route restoration leaves packages mounted while the URL changes to home. The proxy is not rejecting a homepage request at that point.

Source inspection identifies a plausible, **unconfirmed** state-timing mechanism: `home-enhancements.tsx` pushes the planner fragment with `history.pushState(null, ...)`; the installed Next App Router ignores popstate events whose state is null, and its history integration is installed in a passive effect. A fragment entry created before that integration is ready could produce the observed URL/DOM mismatch. The failing trace does not capture history.state, so this is a hypothesis, not a proven internal cause or an implemented fix.

A valid correction must preserve router/history integration and actual navigation/focus behavior. Increasing the timeout, skipping the assertion, injecting navigation from the harness or replacing the listener check with URL-only success would conceal the defect. No such change was made. Further runtime investigation/correction requires explicit authorization beyond this proxy/test-tooling scope.

## Preservation, changed files and gates

Fresh baseline: **226,468 existing artifact/link entries** and **403 source/configuration/document/cache records**, under `build/auth-http-connect-4hc33/task-24c6ecb3-8f40-45e2-bae9-92c5dd40d2ef/`. `completion-preservation.json` records final comparisons and exact authored hashes. All three new source trees, the initial diagnostic failure, the full failed run and the focused failure trace remain retained. Scoped output guards prevented a checkpoint overwrite; a fresh checkpoint name was used. No earlier ignored artifact is claimed recovered.

Only these existing test-tooling/manifest/documentation files were intentionally changed:

- `scripts/lib/loopback-proxy-policy.ts` — literal owned CONNECT authority predicate.
- `scripts/serve-auth-test.mjs` — owner/source/IPC admission and fixed-endpoint, tracked CONNECT tunneling.
- `scripts/setup-auth-test-server.mjs` — trusted expected application-root metadata.
- `scripts/diagnose-auth-loopback.mjs` — real APIRequestContext outcomes, invalid-authority and nonzero-exit probes.
- `scripts/lib/offline-verification-input.mjs` — guarded C3.3 namespace.
- `scripts/prepare-auth-offline-simulation.mjs` — fresh C3.3 output namespace.
- `AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json` — reviewed test-only repin.
- `AUTH_RELEASE_PROXY_DIAGNOSIS_REVIEW.md`, `AUTH_RELEASE_SIMULATION_REVIEW.md`, `PROGRESS.md` — actual findings and evidence.

No existing unit/connected/e2e assertion, application source, migration, production configuration or frozen-release file was edited. Generated effects are new local dependency copies, build/type/Vitest caches, ephemeral TLS and scoped browser/trace evidence. Root TypeScript cache and Git indexes are compared separately. All owned servers were stopped; no global process termination or destructive cleanup occurred.

| Gate                                            | Decision                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| Owned CONNECT correction / negative diagnostics | **PASS**                                                                    |
| Complete disposable simulation                  | **FAIL / NO-GO** — one independently reproduced history-restoration failure |
| Local application readiness assessment          | **UNKNOWN / incomplete** — conditional formal audit not started             |
| Official candidate creation                     | **NO-GO**                                                                   |
| Hosted Auth/API testing                         | **NO-GO**; real provider, signed-JWT/Data API and RLS remain unverified     |
| Production deployment                           | **NO-GO**; no deployment/settings authorization                             |

`AUTH_PRODUCTION_READINESS_REVIEW.md` was deliberately not created: the user permits it only after every required simulation gate passes. No mock result is evidence of hosted Auth/RLS/email behavior.

**Exact next approval:** authorize a separate local-only homepage/browser-history investigation and minimal runtime correction, initially scoped to `src/components/home/home-enhancements.tsx` and, only if necessary, `src/components/layout/site-navigation.tsx`, plus directly related regression instrumentation. First capture history state before fragment navigation and at popstate; test the state-preservation hypothesis before choosing a fix. Preserve the existing visual design, draft preferences, focus/keyboard/reduced-motion assertions and Auth boundaries. Stop for further approval if other runtime files or a navigation redesign are required. This approval has **not** been assumed; no runtime fix is implemented here.

## Historical C3.2 report (retained)

3 November 2026. **Phase 1 PASS. Phase 2 FAIL/incomplete. Phase 3 NOT STARTED.** No application runtime, original test assertion, migration, hosted setting or frozen-release file was edited. No hosted request, account/email/password operation, Git write, official candidate, upload or deployment occurred.

The fresh simulation passed its build, **874 unit tests**, **55 connected Auth tests**, strict TypeScript, lint and scoped formatting. The combined browser suite returned **162 passed / six failed**, exit 1. The authorization explicitly says to stop Phase 2 if any required test fails and not proceed to Phase 3. No suite retry, 30-repeat touch run, post-failure tooling fix or readiness audit followed.

## Confirmed original Chromium failure

The prior launch argument was:

`--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost`

Its wildcard also prevented Chromium from resolving/reaching the configured numeric proxy address `127.0.0.1`. Excluding the name `localhost` did not exclude that numeric address. The controlled diagnostic used the same actual isolated Next server, proxy endpoint, browser channel and TLS behavior with two browser launches:

1. Prior resolver rule: reproduced **`ERR_PROXY_CONNECTION_FAILED`**.
2. Rule additionally excluding **`127.0.0.1`**: the actual canonical-HTTPS login handler returned **200**, with the test server's loopback header and real login controls.

This establishes the failure mechanism independently of the earlier error wording. The final fresh connected suite then passed **55/55** through real application handlers, installed SDK/SSR cookies and stateful loopback Supabase mocks. It does not prove hosted Supabase behavior.

Read-only desktop inspection found no HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/NO_PROXY variables, no enabled WinINET proxy or PAC URL, and WinHTTP reporting direct access. `localhost` resolves to both `::1` and `127.0.0.1`; actual proxy/upstream bindings are numeric IPv4 loopback. Clean child environments exclude proxy variables, and Playwright receives an explicit proxy rather than inheriting OS configuration. No OS setting was changed.

## Exact network boundary

| Role                     | Permitted destinations / behavior                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connected browser        | Proxy `127.0.0.1:3132`; only `CONNECT ghumnenp.vercel.app:443` is forwarded, to fixed `127.0.0.1:3134`                                                                     |
| Public browser           | Proxy `127.0.0.1:3127`; absolute HTTP requests only to `localhost:3126` or `127.0.0.1:3126`, forwarded to fixed `127.0.0.1:3126`                                           |
| Connected Node role      | Exact loopback ports 3132, 3133 (mock/control), 3134 and 3135 (health)                                                                                                     |
| Public Node role         | Exact loopback ports 3126 and 3127                                                                                                                                         |
| Phase-1 controller       | Union of those six reviewed service ports, needed to inspect both owned server modes sequentially                                                                          |
| Build/static processes   | No TCP destination allowlist                                                                                                                                               |
| Unit lifecycle processes | Exact ports allocated by locally owned loopback listeners in the existing isolated unit fixtures, registered per process; no destination range or arbitrary remote address |

All other hosts, private-network addresses, ports, DNS resolutions and UDP are denied. Existing Node child protection remains: clean/replaced environments inherit containment, shell execution is denied, and the dual-use Auth harness is permitted only in its offline `plan` mode. Local named pipes remain available for owned IPC/browser automation. TLS wrapping an already-connected proxy socket validates that socket's actual loopback peer and allowed port.

Playwright's `proxy.bypass` is `<-loopback>`, preventing Chromium's implicit direct loopback bypass. The inspected installed Chromium context code also supplies that rule when an explicit proxy omits a bypass list. The resolver exception therefore does not grant arbitrary loopback-port access: traffic must pass the target-validating proxy.

The public proxy currently rejects **all CONNECT requests**. That remains fail-closed, but causes the separate APIRequestContext compatibility failure below. No CONNECT allowance was added after that failure.

## Phase-1 evidence A–G

Passed diagnostic receipt:

`build/auth-loopback-proxy-4hc32/simulation-1499c966-251e-4b70-bece-be0a651d4e4c/diagnostic-635910af-acea-4d8e-890f-2220878d9bdc/`

| Requirement                        | Observed result                                                                                                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Intended local server reachable | Corrected Chromium reached the actual HTTPS and public HTTP Next login handlers, 200                                                                                      |
| B. Unauthorized local port blocked | IPv4 and IPv6 port 3199 denied in both modes; independent proxy requests returned 403; an owned decoy listener received **zero requests**                                 |
| C. External HTTPS blocked          | `untrusted.example.invalid` failed with `ERR_TUNNEL_CONNECTION_FAILED` in both modes                                                                                      |
| D. Hosted Supabase blocked         | Supabase target failed locally with `ERR_TUNNEL_CONNECTION_FAILED` in both modes; no upstream hosted connection                                                           |
| E. Invalid proxy fails closed      | Four malformed/wrong-endpoint proxy configurations rejected before launch                                                                                                 |
| F. Credential/token privacy        | No real credentials used; the inert header canary was absent from captured output; no token-bearing URLs, trace or video recording                                        |
| G. Expected source                 | Explicit staged roots, hash checks and physical application-reference checks before/after; actual Next handlers and an owned IPC server, no success-response interception |

The diagnostic contains **21 records**, including intermediate transport records, not 21 additional unit/browser tests. After each denial it verifies that the allowed handler remains reachable on a fresh page. Unauthorized Node access to port 3199 is also rejected before connection creation. Commands, environment names, logs and real exit codes are preserved under the receipt. `proxy-diagnostic` exited **0**.

Two initial Phase-1 diagnostic failures are retained:

- `simulation-baa39aaf-bd2d-4b43-92b3-b7d48a362966`: the new probe incorrectly required a browser HTTP response object for a proxy 403. Chromium represents that denial as `ERR_HTTP_RESPONSE_CODE_FAILURE`.
- `simulation-1ca32db2-6b4d-41cb-837b-33b5b23c407c`: a health navigation reused the denied page and was interrupted by Chromium's queued `chrome-error://` commit.

The diagnostic was corrected to independently assert the proxy's exact 403, an explicit browser denial, zero unauthorized-listener hits and successful health access on a **fresh page**. No wait, retry loop, runtime timing patch or existing Auth/accessibility assertion change was introduced. Each corrected packet used a new source/evidence tree; earlier failures were not overwritten. These Phase-1 harness corrections were explicitly authorized; the Phase-2 failure below was not retried.

## Frozen inputs and fresh Phase-2 tree

Application manifest remains byte-identical:

`eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13`

All **137 application files** retain their hashes. The separate offline manifest now pins **136 verification inputs** (three additions to 133), including the same 31 unit files, three inert fixtures and 27 SQL text references:

`3f4f43ec852c4507e173d58962d228047f596b4eacfc1c0ad2bb04e5e85219a4`

The new additions are `scripts/diagnose-auth-loopback.mjs`, `scripts/lib/loopback-proxy-policy.ts` and `scripts/lib/offline-server-network.mjs`. Existing test-tool changes are repinned only in that offline manifest; the original candidate manifest's historical verification list is not the current tooling authority. Its application payload is unchanged. There is no official immutable candidate.

Fresh Phase-2 container:

`test-results/auth-turn4hc32-913b8218-570e-441a-be2d-d67509a78a6d/`

Verification root: `verification/`. Application root relative to it:

`test-results/auth-turn4hc2-e0846206-35af-4a6b-a4a5-b43602b443d6/site/`

Durable evidence:

`build/auth-loopback-proxy-4hc32/simulation-913b8218-570e-441a-be2d-d67509a78a6d/`

Only 137 application and 136 verification source files are copied, with per-file hashes. Application static-read references are internal hardlinks to the same disposable application files; original sources are copied rather than linked. All 22,905 installed dependency files are copied locally, excluding generated dependency caches, with no fetch/install or original-checkout dependency link. SQL and fixtures stay outside the application source root and are never executed against PostgreSQL.

## Actual Phase-2 results

| Check                                             | Result / receipt                                                                                                                    |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Clean isolated production build                   | **PASS, exit 0**; webpack, Next 16.3.8; `build-94bd0fe6-4e7f-473c-9e95-b01520045751/`                                               |
| Requested routes                                  | All Auth/account, `/`, `/packages`, public unavailable comparison/detail and proxy routes compiled; no route was fabricated         |
| Full unit suite                                   | **874 passed / zero failed / zero skipped**, 31 files, exit 0; `unit-00331fd6-eff9-40ef-abc9-ef0aa7cfcbe1/`                         |
| Connected actual-handler/model suite              | **55 passed / zero failed / zero skipped / zero flaky**, exit 0; `connected-0292aee9-2d64-4c06-a346-0591e7014693/`                  |
| Auth/public/homepage browsers                     | **162 passed / six failed / zero skipped / zero flaky**, exit 1; `browser-8faa3b3d-8f83-4a89-89ce-fb405a077bbe/`                    |
| Homepage / focus / infrastructure within that run | **25/25**, **11/11**, **6/6** respectively                                                                                          |
| Marketplace Production browser files              | **15/15** across search/comparison/detail; fixture exclusion/unavailable behavior assertions passed                                 |
| Original touch assertion                          | Passed once within the homepage suite; the separate **30 consecutive repetitions were NOT RUN** after the stop                      |
| Strict application and verification TypeScript    | Both exit 0                                                                                                                         |
| Lint / scoped source formatting                   | All **11 lint batches** and **11 formatting batches** exit 0; `static-d6a058bf-1e67-4be5-bb1d-eb4a98536542/`                        |
| Final output-marker/trace scan                    | **NOT RUN as a separate final simulation gate** after the stop; do not reuse earlier scan results as this run's completion evidence |
| Phase-3 production-readiness audit                | **NOT STARTED**; its prerequisite did not pass                                                                                      |

The build uses no live/public key or mock policy at compilation. Dynamic test servers receive inert settings only during execution. `NEXT_PRIVATE_OUTPUT_TRACE_ROOT` confines the inspected pinned Next loader's root; webpack is explicit. These are test controls, not changes to application configuration or evidence of an independently tested default-Turbopack deployment. Exact commands, cwd, output paths, environment **names**, warnings and exit codes are in each `commands.json`/log. The final build emitted no warning; the five previously documented historical formatting failures remain outside task scope, with their source hashes preserved rather than reformatted.

## New Phase-2 failure: HTTP API requests use CONNECT

All six failures are the existing Playwright **`request` fixture**, not page navigation:

- `auth-account.spec.ts`: account document 200 and private endpoint 401 expected; proxy returned 403 (two cases).
- `auth-confirmation.spec.ts`: verifier GET 405 expected; proxy returned 403.
- `auth-login.spec.ts`, `auth-recovery.spec.ts`, `auth-signup.spec.ts`: safe rejection redirect 303 expected; proxy returned 403 (three cases).

The installed Playwright `coreBundle.js` implementation of `createProxyAgent()` uses `HttpsProxyAgent` even for an HTTP target. Its bundled `utilsBundle.js` agent sends `CONNECT <host>:<port>` before the HTTP request, and replays a proxy's failed CONNECT response to the request caller. The new public proxy's `connect` handler unconditionally returns 403. Thus these HTTP API requests never reach the intended local application handlers, explaining their common 403 and the difference from Chromium's passing absolute-form HTTP page traffic.

This is a **source-identified test-transport incompatibility**, not evidence of an application authorization defect. The six expected statuses were not changed. `failure-summary.json`, the full reporter and logs are retained. No new runtime probe or proxy correction followed the Phase-2 failure.

Connected and public server lifecycle receipts both show acknowledged natural exit 0 and released ports. The browser runner correctly preserved exit 1 for the failed assertions; it did not turn successful cleanup into an assertion pass.

## Security findings and gate decisions

- **High — release validation blocker:** intended HTTP APIRequestContext traffic is rejected by the strict public CONNECT policy. Six required assertions remain unverified in the complete run.
- **Medium — incomplete validation:** 30 touch repetitions, the final output scan and conditional production-readiness audit were not executed after the required stop. One passing touch case does not establish 30-run stability.
- **Residual evidence limits:** tests use local mocks and emulated Chromium/Edge, not hosted Auth/RLS, real mail delivery, real signed JWT authorization, physical mobile devices or Vercel infrastructure logging. No new project-specific dashboard setting was verified.

Phase 1: **PASS**. Complete simulation: **FAIL/incomplete**. Official candidate creation: **NO-GO**. Hosted testing: **NO-GO**. Production deployment: **NO-GO**. The local implementation has strong unit/connected evidence but has not received the conditional full readiness assessment. `AUTH_PRODUCTION_READINESS_REVIEW.md` was not created because Phase 3 did not become authorized to proceed.

## Preservation and exact source changes

Fresh baseline: **132,013 existing artifact/link entries** and **399 source/configuration/document/cache records**, under `build/auth-loopback-proxy-4hc32/task-19786478-2a70-4331-9102-0fa29f14e6ee/`. Final comparisons and exact authored file hashes are in `completion-preservation.json`. No prior simulation, screenshot, receipt or failed-test evidence is deleted. Four new trees are retained: two initially failing diagnostics, the passing Phase-1 tree and the separate Phase-2 tree.

New files:

- `scripts/diagnose-auth-loopback.mjs`
- `scripts/lib/loopback-proxy-policy.ts`
- `scripts/lib/offline-server-network.mjs`
- `AUTH_RELEASE_PROXY_DIAGNOSIS_REVIEW.md`

Updated existing files:

- `scripts/lib/offline-verification-network.mjs` — finite role ports, unit-owned listener registration and validation of TLS over existing allowed sockets.
- `scripts/lib/offline-verification-input.mjs` — guarded disposable C3.2 namespace.
- `scripts/serve-auth-test.mjs` — strict local HTTP proxy in test mode only.
- `scripts/setup-auth-test-server.mjs` — strict server preload/role environment and owned proxy port.
- `scripts/prepare-auth-offline-simulation.mjs` — explicit new test inputs, C3.2 output namespace and network policy metadata.
- `scripts/run-auth-offline-simulation.mjs` — diagnostic operation and exact per-mode port environment.
- `playwright.auth-offline.config.ts` — corrected resolver rule, required target-validating proxy and no direct loopback bypass.
- `AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json` — reviewed test-only repin; no application payload expansion.
- `AUTH_RELEASE_SIMULATION_REVIEW.md` and `PROGRESS.md` — actual status/evidence.

Original `src/`, all existing unit/connected/e2e assertions, application configuration, SQL and frozen release remain unchanged. Generated effects are confined to new disposable/evidence roots: dependency copies, `.next`/type caches, new Vitest caches, ephemeral test TLS and scoped browser artifacts. Browser profiles are Playwright-owned temporary profiles, not the user's signed-in browser. No global settings or certificates were installed. The earlier lost ignored artifacts remain **unrecovered**; preserving today's baseline does not recover them.

## Exact next authorization and proposed bounded correction

The user's explicit Phase-2 stop condition requires separate authorization before continuing. Proposed **local-only** batch:

1. In the public test proxy, allow CONNECT **only** for the literal owned destinations `localhost:3126` and `127.0.0.1:3126`, with a fixed upstream `127.0.0.1:3126`. Keep every other local, private, external and Supabase target rejected; track upstream sockets for owned cleanup. Do not implement a general-purpose CONNECT proxy.
2. Extend the independent diagnostic to include Playwright's actual APIRequestContext over both proxy modes, asserting the unchanged local 200/401/405/303 responses, external/unauthorized CONNECT denials, zero decoy hits and cleanup. Keep all existing Auth/accessibility tests unchanged.
3. Re-pin only the affected test inputs and run a **new** complete disposable simulation. Execute the 30 original touch repetitions and final security/preservation checks only after preceding required gates pass. Start Phase 3 only after a fully green result.

This proposal is prepared, **not implemented**. It does not request application changes, a Git write, an official candidate, hosted operations or deployment.
