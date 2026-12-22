# Ghumne Turn 4A — traveler login, local implementation

Date: 2026-11-02. Supabase identity target remains `enyfguwoqhcprqeuhain`; canonical website origin remains `https://ghumnenp.vercel.app`. **No real sign-in, hosted request, account, email, SQL, deployment or settings change is part of this work. Deployment remains NO-GO.**

## Before and after

| Area | Before | Turn 4A |
| --- | --- | --- |
| Login route | Absent | `/login` uses the existing brand, fonts, semantic colors, Input/Button/Field primitives and a responsive single-column card. |
| Credentials | No form | Native labeled email/password fields with username/current-password autocomplete; password show/hide, required-field feedback and keyboard focus. Password values stay outside React state and serialized page props. |
| Sign-in | No operation handler | Same-origin JSON POST `/auth/login`, bounded request validation, a request-scoped Supabase SSR password client and staged cookies. |
| Redirects | No login policy | Only exact `/` and `/packages` are accepted; `/` is the default. Unsafe/unknown/duplicate login query fields redirect to the fixed clean login URL before rendering. No dashboard is invented. |
| Failures | No login feedback | Incorrect password, unknown/banned account and unconfirmed email share one generic credential outcome. Unavailable/network/malformed/expired-session outcomes stop without automatic retries. |
| Other account features | Missing | Signup, recovery, logout, profile, agency and admin workflows stay outside this batch. The screen states registration/recovery are unavailable. |

## Flow and security decisions

1. GET `/login` is dynamic, private/no-store, no-referrer and noindex. Like confirmation, it skips prior-session refresh; opening the page never authenticates an old cookie or makes an Auth request. Development request URL logging excludes `/login`. Infrastructure logging is a separate unresolved deployment concern.
2. The form remains disabled until hydration and explains the JavaScript/loading requirement. Local field errors are associated with inputs and focus the first invalid field. Show/hide uses a native action button associated with the password input; its action text changes predictably. Loading disables the fieldset; a synchronous ref guard closes the pre-render double-submission gap.
3. Email is trimmed; passwords are not trimmed, lowercased or normalized. Email/password length and the 8KB JSON cap are request resource bounds, not a new signup/password-strength policy. No credentials are accepted from URL fields or returned in errors.
4. POST requires the exact canonical HTTPS Origin, or exact `http://localhost:3000` in development only, matching the request origin. Cross-site provenance, query-bearing endpoint URLs, malformed/oversized bodies, non-JSON requests, unknown fields and unsupported destinations are rejected before SDK use. There is no client-supplied role or permission field.
5. A **separate password-only transport** permits one POST to the pinned Ghumne `/auth/v1/token?grant_type=password` endpoint. It refuses other methods, hosts, redirects and operations, bounds/decodes responses, strips upstream error details before SDK handling and has a 10-second timeout. The confirmation/refresh transport is unchanged and still refuses password sign-in.
6. A trusted successful Auth response must supply a confirmed matching user, nonempty access/refresh tokens and a current session. JWT shape/subject/issuer/audience/expiry/not-before are checked for consistency. This decoding is **not a signature-verification or application-role service**; trust here comes from the pinned TLS Auth response. Future private routes still need trusted identity/current-role checks and RLS. No role metadata is used for access decisions.
7. Old cookie values are not loaded or refreshed during login. Names are retained for stale-chunk cleanup after success. SDK writes stay staged until all checks pass, then retain host-only, Path=/, SameSite=Lax and HTTPS Secure boundaries. Browser-readable SSR cookie behavior and SDK lifetime remain unchanged; no remember-me lifetime or HttpOnly-only redesign is introduced. Failure emits no Set-Cookie, preserving the previous browser session. Request-scoped staging does not mix simultaneous attempts.
8. The response body exposes only outcome and allowlisted destination. Successful UI handling clears the password and performs full navigation to read the new cookie session without reusing anonymous RSC data. Bad credentials allow a fresh manual attempt with a cleared password. Uncertain responses disable further submission and offer Return to Ghumne; there is no automatic retry, signup, resend, logout or cleanup.
9. A future real password login would create/update hosted Auth sessions, sign-in metadata and logs. No rollback or deletion is implied by a failed acknowledgement. The frozen Auth release remains a separate payload and is not updated to include this screen.

## Exact changed files (17)

- `src/app/(auth)/login/page.tsx` (new)
- `src/components/auth/login-form.tsx` (new)
- `src/features/auth/login-policy.ts` (new)
- `src/app/auth/login/route.ts` (new)
- `src/lib/supabase/password.ts` (new)
- `src/lib/supabase/password-fetch.ts` (new)
- `src/proxy.ts` — login privacy, query sanitation and no prior-session refresh only.
- `next.config.ts` — exclude login request URLs from development request logging.
- `src/tests/unit/auth-login.test.ts` (new)
- `src/tests/e2e/auth-login.spec.ts` (new)
- `playwright.login.config.ts` (new)
- `scripts/test-login.mjs` (new)
- `scripts/lib/block-auth-test-network.mjs` (new)
- `AUTH_LOGIN_IMPLEMENTATION_REVIEW.md` (new)
- `ARCHITECTURE.md`
- `PROGRESS.md`
- `supabase/IDENTITY_AUTH_API_TEST_PLAN.md` — local UI status; existing hosted test scopes/holds unchanged.

## Offline validation

The browser runner copies source/assets/configuration and necessary local type-support scripts into ignored `test-results/auth-turn4a/site`, with **no `.env`, credentials, `.git`, release worktree or SQL files**. It builds with an inert public key and the known nonsecret project URL. A test-only preload blocks outbound fetch and native HTTP/HTTPS in the Next build and server. Browser nonlocal requests are blocked independently. Successful and credential submissions are intercepted in the browser; real local HTTP cases exercise only rejection, GET/privacy and no-session-refresh paths. SDK/SSR success and failure cookies use fully intercepted unit HTTP with inert JWTs/passwords. No mock adapter is imported by application runtime.

Reproduce locally without accounts or network access:

```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
node scripts/test-login.mjs
```

`node scripts/test-login.mjs --build-only` prepares only the credential-free production build. The isolated Playwright configuration uses port 3126 and refuses an existing server. Trace recording is off; synthetic-only screenshots are under `test-results/auth-turn4a/screenshots`.

Final validation: **529 unit tests /23 files passed** (67 new), strict TypeScript, zero-warning lint, formatting of all **13 changed code/test/config files**, and the isolated production build passed. All **42 local Production browser cases passed**: **18 login +8 retained confirmation +16 public homepage/marketplace checks**. The earlier 18 focused login cases are repetitions, not extra cases. Responsive checks cover **320/375/768/1440px**, normal/200% text, keyboard focus, minimum 44px controls, reduced motion, no horizontal overflow and automated WCAG axe results. No test was skipped or marked expected failure.

All **160 baseline source/configuration/migration hashes** outside the two intended existing-code edits match. From the preceding 112-file protection set, only `src/proxy.ts`, `next.config.ts` and the Auth/API plan's local-status documentation changed intentionally; the other 109 remain unchanged. All existing homepage, marketplace, confirmation transport/UI, backend contracts, migrations, dependencies and existing test/config files are preserved. The frozen worktree is clean at **`ad0eaced8b15e5edeb2ab175b98b283f93252da5`**. Generated root `next-env.d.ts` was restored byte-for-byte. Pre-existing unrelated working-tree changes remain intact.

Windows Playwright teardown required stopping only the identified test servers after the test bodies completed; the final full runner returned **exit 0 /42 passed**. Receipts, protected baselines and exact changed-file hashes are in ignored `test-results/auth-turn4a/validation-summary.json` and adjacent logs. The copied project emits existing nested-workspace/colour-environment warnings; these are documented test-environment limitations, not zero-warning browser/performance certification. The full development marketplace and intermittent homepage touch-focus suites were not rerun; their source/tests remain unchanged.

Reviewed fresh normal-layout screenshots are `test-results/auth-turn4a/screenshots/login-{320,375,768,1440}-clean.png`; keyboard-focus/viewport captures are adjacent. A separate fresh-page check confirms normal mobile viewport, document, body and main heights are all 1000px. This avoids stale full-page capture dimensions after automated text resizing; no application design workaround was needed. The screenshots contain no credentials or actual account/session data.

Initial local issues were corrected: a test fixture's token literal typing, missing type-support scripts in the isolated copy, a preload variable lint rule, exact-label test selectors conflicting with required asterisks, and a genuinely absent no-JavaScript explanation. That explanation now uses server-rendered initial loading text instead of relying on a client-component noscript. Early stopped/failed runs remain in the local receipts; final results do not count them as passes or skip cases.

## Remaining limits and approvals

- Real Supabase login, JWT validity, session revocation/expiry across devices, email delivery and deployed SSR cookies remain untested. Password-manager tests validate native form/autocomplete/value behavior, not every third-party manager.
- Only canonical HTTPS and exact development localhost are supported. Preview hosts and local production port 3126 are not added to the Origin allowlist; valid browser tests intercept POSTs instead of relaxing it.
- No new abuse/rate-limit service, CAPTCHA, MFA or breached-password control is activated. Existing dashboard mail/password/abuse findings and infrastructure privacy need pre-launch review. Missing controls and account functionality are not covered by a local security pass.
- This is not a new approved release commit. Production environment provenance, source/recovery/automation/protection gates and separate deployment approval still apply. The canonical website points at the dedicated development database; no production-use promotion is implied.
- No homepage, marketplace, frozen Auth worktree/commit, migration, backend contract, dependency, hosted setting, signup/email, cleanup, push or deployment change. Turn 4B has not begun.
