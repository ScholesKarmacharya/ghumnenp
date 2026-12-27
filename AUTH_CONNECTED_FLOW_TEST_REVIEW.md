# Turn 4H-B — local connected Auth flow validation

**Historical-evidence notice, 3 November:** during Turn 4H-B.1, an incorrectly configured temporary Playwright output directory deleted the ignored test-results tree. The frozen checkout's tracked files were restored from its unchanged Git commit/index, but the historical ignored receipts, manifests, screenshots and copies referenced below were not recoverable. The recorded results below describe the earlier runs; their original ignored evidence is no longer available for independent re-inspection. See [the incident, recovery and new guarded testing evidence](TEST_INFRASTRUCTURE_STABILIZATION_REVIEW.md). This notice does not authorize release preparation or hosted operations.

Date: 2026-11-03 (Nepal). Intended future hosted project: **enyfguwoqhcprqeuhain**. **No hosted request, account, email, password change, database operation, deployment, push or settings change was performed. Deployment remains NO-GO.** This batch adds local testing infrastructure; it does not activate any application gate or prepare a release.

## Implementation and containment

The isolated build is a copy of the current application in ignored `test-results/auth-turn4hb/site`. The runner copies no environment files, SQL, Git metadata or frozen release worktree, rejects pre-existing `.env*` files in that directory, and inherits only OS-essential environment names. Public values and credentials are inert. Existing signup/recovery/account configuration contracts receive `reviewed` **inside the isolated child only**, using explicitly synthetic password rules from the existing mock fixtures. This is necessary to reach real handlers instead of their deliberate mock-mode refusal. It is not approval of hosted configuration. The actual hosted password policy remains **Unknown**.

The test-only custom Next server uses the installed Next.js production request handler, application proxy, route files, Supabase JS SDK, SSR cookie adapters and DAL. A loopback HTTP CONNECT proxy accepts only `ghumnenp.vercel.app:443`, forwarding bytes to a loopback HTTPS listener. The browser therefore exercises the unchanged canonical-Origin checks and Secure cookies. A short-lived self-signed test certificate is generated locally by the existing Git OpenSSL executable, stored only in ignored test output, and trusted only through the isolated Playwright context's `ignoreHTTPSErrors`. No OS/browser certificate store is changed. **This does not verify hosted TLS or the Vercel runtime.**

Provider requests are diverted below application transports by a test-only Node preload to an in-memory Auth/profile protocol model. The model has multiple users, confirmation/recovery one-time tokens, password credentials, expiring access sessions, rotating refresh tokens, owner-bound profiles, optimistic timestamps, logout revocation, one-shot faults and deterministic response barriers. Broker events retain only operation names and synthetic identity IDs, not request bodies, passwords, headers or tokens. Control endpoints exist only on a separate numeric-loopback broker, outside Next and outside application routes. They create fixtures, inspect modeled state and inject faults; they do not supply application success responses.

The preload rejects nonloopback fetch, HTTP, HTTPS, TCP, TLS and DNS operations; UDP is disabled. The browser's proxy rejects alternate targets and browser routing aborts noncanonical requests. Tests assert zero unexpected browser requests. Application response assertions also require a test-only loopback header. The build uses the same network preload. There is no fallback to real Supabase if the broker is unavailable. This is test-process containment, not an OS firewall or a sandbox for malicious dependencies/native code. It must never be installed in deployed runtime code.

No application/runtime fix was necessary after exercising the connected paths. Initial harness failures were corrected in the new test infrastructure: Node's normalized socket-argument tuple required explicit guarding; Playwright defaults were inappropriate for broker controls (controls now use numeric-loopback Node fetch); required-label selectors were too exact; navigation needed to wait for the destination before filling a reused email field; login tests now explicitly request the existing allowed `/packages` return rather than assuming it is the default. The default remains `/`. Retries are disabled. No assertion was removed to hide an application defect.

## Evidence categories

| Category                                | Evidence                                                                                                       | What it establishes                                                                                                                                |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| A — actual application HTTP handlers    | 53 connected Playwright cases against the built Next server, without application-response fulfillment          | Real routing/proxy, validation, transports, SDK parsing, cookie staging, request continuity and DAL behavior against a stateful provider model     |
| B — mocked provider/SDK and local units | 403 focused Auth unit cases, including 13 new model/containment cases; full unit run recorded separately       | Protocol-model behavior, operation boundaries and existing narrowly mocked route/helper cases; these are not additional connected HTTP journeys    |
| C — intercepted application responses   | 126 existing Auth/public-marketplace browser assertions; many Auth cases fulfill browser application responses | Existing UI states, negative/failure UX, keyboard, no-JS, responsive and accessibility regressions; not proof of provider/session integration      |
| D — hosted behavior                     | Not executed                                                                                                   | Real mail, GoTrue/JWT verification, database triggers, grants/RLS, Vercel cookies/logging, configured templates and actual recovery are unverified |

The connected cases use no application `route.fulfill`, SDK module replacement or canned application success response. Browser routing only allows/blocks network destinations. Injected provider errors and delayed provider responses are part of the explicitly modeled service.

## Journey and security results

| Journey/boundary                                 | Observed locally                                                                                                                                                                                                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A: signup → check email → confirmation → account | One unconfirmed modeled identity; no signup session cookie; manual confirmation only; fragment removed; OTP consumed; SSR cookies installed; successful confirmation does not ask for another login; account identity comes from `getUser()` and the self-owned profile                     |
| B: login → account → edit → logout               | Password handler installs a session; only display name is updated; stale revisions and changes between read/conditional PATCH produce 409 without overwriting; successful logout deletes session cookies, installs the HttpOnly fence and denies later account reads                        |
| C: forgot → recovery fragment → reset → login    | Generic existing/nonexistent-account notice; recovery verification precedes password update; no browser session is installed; used token rejected; old modeled password rejected and subsequent new-password login succeeds                                                                 |
| Recovery isolation                               | Confirmation/recovery token hashes cannot cross provider token types; random/expired/used links fail; ordinary login cookies do not authorize reset; reset takes no user ID/role selector                                                                                                   |
| Identity isolation                               | Two independent browser contexts return only their own projections; foreign revisions, explicit owner queries and protected profile fields are rejected; modified cookie user/role hints cannot replace the verified identity; forged access token fails verification before profile access |
| Failure/expiry                                   | Anonymous, malformed, expired/unrefreshable, unconfirmed, missing-profile, wrong-owner provider row, Auth outage and refresh outage fail closed; no profile query follows failed identity verification; unknown profiles are not created automatically                                      |
| Refresh/cookies                                  | Account refresh and the public proxy rotate cookies; padded session payloads exercise real SDK cookie chunks; login removes stale chunks; cookies are host-only, `/`, Secure and SameSite=Lax over the local HTTPS path; logout clears current session chunks                               |
| Logout races                                     | Held profile response cannot revive private UI after logout; a late refresh can reinstall session cookies, but cannot remove the separate HttpOnly sign-out fence or authorize later reads; two tabs receive actual logout notices                                                          |
| Foreground/history                               | Hidden state clears private UI; visible state rereads the verified profile; sign-out survives history navigation and dispatched visibility/pageshow events. `pageshow.persisted=true` is simulated: actual browser BFCache admission/restoration is not established                         |
| Uncertain operations                             | Lost acknowledgements after signup, OTP consumption, profile save, password update and provider logout stop without automatic retry. Explicit later reads/logins can resolve modeled state. Provider logout uncertainty still clears local cookies and fences account access                |
| Origin/CSRF/redirects                            | All seven mutation paths reject missing/foreign/localhost/null Origins or cross-site metadata before provider access; returns remain limited to `/` and `/packages`; external, protocol-relative, malformed and `/account` return targets rejected                                          |
| Privacy                                          | Account HTML/RSC contains no private identity before browser verification; private API/documents are no-store, noindex and no-referrer. No targeted inert password/JWT/refresh/OTP/private-provider marker appeared in captured server/test output or browser console                       |
| Accessible layout                                | Authenticated account passes axe, keyboard focus and normal/200% text reflow at 320/375/768/1440px, with no page overflow; prior Auth/public accessibility cases also retained                                                                                                              |

Session cookies retain the existing SDK architecture; do not describe them all as HttpOnly. The independent sign-out fence is HttpOnly. The race test intentionally demonstrates that a request authorized **before** logout can finish later, including a private response or refreshed cookies; UI generations/fences reject stale presentation and future reads. It does not promise cancellation of server work already accepted, instantaneous JWT revocation or global logout on every device.

## Validation and open failures

- **53/53 connected cases passed**, runner exit 0, no retries. The earlier 52-case run and smaller journey reruns overlap; do not add them to the distinct count.
- **403/403 focused Auth unit cases passed** across eight files, including **13 new** protocol-model/containment cases.
- **Full unit suite: 791 passed, seven failed /798** across 28 files. All seven failures are the existing `detail-navigation.test.ts` cases `detail-draft`, `detail-paused`, `detail-archived`, `detail-inactive-agency`, `detail-expired-subscription`, `detail-unapproved` and `detail-strict-policy`. The current `demoRepository(mode)` implements only `error`/`empty`, returning the same ordinary published candidates for those seven scenario names. The test and fixture files match this task's starting hashes. They were not modified or skipped. Earlier reported 785/785 does not override the current observed failures. A separate marketplace fixture repair/review is needed; do not weaken eligibility assertions.
- **126/126 existing Auth/public-marketplace browser assertions passed**; **25/25 unchanged homepage assertions passed in this run**. The older runner required stopping its specifically identified loopback server after assertions finished on Windows; the PowerShell wrapper returned 1. Report assertion counts separately from this teardown/command failure. New connected-runner teardown is deterministic and exited 0.
- **Strict TypeScript, zero-warning lint, changed-file formatting and isolated production build passed.** The harmless multiple-lockfile/workspace inference warning remains. No dependency was installed or changed.
- Connected screenshots: `test-results/auth-turn4hb/screenshots/account-{320,375,768,1440}.png`. Desktop/mobile images were inspected locally. These show synthetic accounts only, not hosted authentication.

The aggregate test run is **not fully green** because of the seven existing unit failures and the older runner's nonzero teardown wrappers. Passing Auth mock tests do not establish hosted security or authorize a release.

## Homepage failure classification (separate, unchanged)

Turn 4H-A recorded 24 passes/one immediate running-animation-count failure at `src/tests/e2e/homepage.spec.ts:410`. This batch's single full homepage run passed all 25, including reduced motion, touch focus and clock/highlight. That is new run evidence, **not a repair or resolution of historical intermittency**.

Three fresh read-only diagnostic samples under reduced motion observed **11, three and 11** immediate running objects. All were pending `CSSTransition` instances with **0.01ms** duration; hero animation was `none` and focus was `finder-title`. Waiting for those existing animations' `finished` promises and a render frame yielded **zero** running animations in each sample. Evidence: ignored `test-results/auth-turn4hb/homepage-motion-diagnostic.json`; prior failure evidence remains in `auth-turn4ha`.

Classification: the evidence supports **an overly strict instantaneous animation-count assertion interacting with browser scheduling**, rather than a demonstrated persistent reduced-motion accessibility defect. A 0.01ms CSS transition can be scheduled but not yet sampled when the assertion runs. This does not exclude all manual/real-device accessibility issues. No homepage source or test was changed. A separate approved fix should preserve focus, highlight, transform and hero-animation checks, assert reduced durations, and wait for bounded animation completion/settled sampling before checking zero persistent motion. Do not add arbitrary sleeps, remove the assertion or retry until green.

## Exact changed paths (12)

New test infrastructure and cases (nine):

1. `scripts/lib/stateful-auth-provider.ts` — in-memory Auth/profile model and controlled fault/barrier behavior.
2. `scripts/lib/connected-auth-network.mjs` — provider diversion plus nonloopback socket/DNS/HTTP guards.
3. `scripts/serve-connected-auth.mjs` — loopback broker, CONNECT tunnel and real production Next HTTPS handler.
4. `scripts/stop-connected-auth.mjs` — scoped loopback-only teardown.
5. `scripts/test-connected-auth.mjs` — environment-isolated build/run, ephemeral certificate, captured-output marker scan.
6. `playwright.connected-auth.config.ts` — one worker, no retries, local proxy, no trace/video and explicit teardown.
7. `src/tests/connected/helpers.ts` — actual HTTP operations, cookie contexts and separate loopback fixture controls.
8. `src/tests/connected/auth-journeys.spec.ts` — connected journeys, negative/race/privacy and responsive cases.
9. `src/tests/unit/auth-stateful-provider.test.ts` — protocol-model and network-containment checks.

Documentation (three):

10. `AUTH_CONNECTED_FLOW_TEST_REVIEW.md` — this evidence/limitations report.
11. `supabase/IDENTITY_AUTH_API_TEST_PLAN.md` — local evidence classification and unchanged hosted gates.
12. `PROGRESS.md` — current results, failures and holds.

All application runtime files, prior tests, homepage/marketplace files, Auth transports, package/dependency files and nine migrations retain their starting contents. Generated root Next declarations are restored to the starting bytes after validation. The frozen Auth worktree remains clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`. Migration 001 remains `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`. Ignored evidence and hashes are in `test-results/auth-turn4hb`; they are not a commit payload.

## Reproduction

Use existing Node 24, dependencies, Edge/Chromium and Git OpenSSL; no installation, Docker or WSL is required:

```powershell
node scripts/test-connected-auth.mjs
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
```

`node scripts/test-connected-auth.mjs --build-only` stops after the isolated build. Test selection flags follow the runner, for example `--grep 'A:|B:|C:'`. The production gates in the root application are never rewritten. Ports 3132–3135 must be free; the harness refuses an existing server. For the existing intercepted regressions use `node scripts/test-auth-integration-fixes.mjs 'auth-|feedback-production|marketplace-.*production'`; run its `homepage.spec.ts` selection separately. The known older Windows teardown limitation must be recorded if it recurs. Never substitute real credentials/configuration or relax the connected harness proxy/preload to make a test pass.

## Remaining limits and next steps

This model does not reproduce GoTrue internals, RLS, grants, triggers, role assignment, email delivery, secure-password-change settings, CAPTCHA, rate limits, real key rotation/JWKS or cryptographic provider acceptance. Its JWT-shaped responses use an inert HMAC and a session lookup; this is not real Supabase signed-JWT evidence. Profile creation is modeled, not a migration-trigger test. Refresh-token reuse/grace rules, recovery session revocation and side effects are simplified. No test establishes actual BFCache restoration, mobile Safari, assistive-technology behavior or Vercel logging/redaction. Targeted log scans are not a universal no-leak guarantee; safe generic SDK warnings/errors were observed for corrupt cookies and terminal refresh/logout failures.

Recommended separate work: repair/review the seven marketplace fixture modes; approve a focused homepage motion assertion follow-up; then resolve verified hosted password/email/redirect/template/inbox and cleanup prerequisites before seeking scoped hosted testing approval. Hosted security validation, deployment and any full release preparation remain **NO-GO**. Do not run migrations, live Auth/API tests, cleanup, email/template activation or deployment on the strength of this report.
