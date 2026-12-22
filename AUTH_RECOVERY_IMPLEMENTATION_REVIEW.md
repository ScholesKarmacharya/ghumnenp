# Ghumne Turn 4C — password recovery, local implementation

Date: 2026-11-02. Project remains **enyfguwoqhcprqeuhain**; canonical origin **https://ghumnenp.vercel.app**. **Local mocks only: no recovery email, real verification, password change, hosted request, SQL, deployment, push or settings change.** Live recovery/reset and deployment remain **NO-GO**. Hosted password policy is **Unknown**.

## Before and after

| Area | Before | Turn 4C |
| --- | --- | --- |
| Recovery request | No screen/operation | `/forgot-password`, labeled email with native email autocomplete, field error/focus, pending/duplicate guard and generic conditional email notice. |
| Password reset | No screen/operation | `/reset-password` reads a recovery-only fragment, scrubs it, then offers new/confirm password fields with independent visibility controls when a policy is available. |
| Recovery authority | No dedicated path | POST `/auth/recovery/reset` verifies TokenHash with **type recovery** before using only the returned temporary session to update the password. A normal login cookie/JWT does not authorize it. |
| Outcome | Absent | Fixed invalid/expired-or-used/success/uncertain states. No automatic retry, resend, account lookup or cleanup. Success links to `/login` and does not sign in. |
| Activation | Unknown password/mail setup | Held by default; labeled mock forms cannot make provider requests. Unknown policy blocks reset **before token consumption**. |

## Exact changed files (23)

Application (11 new):

- `src/app/(auth)/forgot-password/page.tsx`
- `src/app/(auth)/reset-password/page.tsx`
- `src/components/auth/recovery-shell.tsx`
- `src/components/auth/forgot-password-form.tsx`
- `src/components/auth/reset-password-form.tsx`
- `src/features/auth/recovery-policy.ts`
- `src/lib/supabase/recovery-configuration.ts`
- `src/lib/supabase/recovery-http.ts`
- `src/lib/supabase/recovery.ts`
- `src/app/auth/recovery/request/route.ts`
- `src/app/auth/recovery/reset/route.ts`

Existing integration (two):

- `src/proxy.ts` — private/no-store Auth headers, no prior-session refresh, fixed clean redirects for recovery-page queries.
- `next.config.ts` — suppress recovery-page incoming URLs in development request logging, including trailing-slash/subpath forms.

Tests/tooling (six new):

- `src/tests/unit/auth-recovery.test.ts`
- `src/tests/e2e/auth-recovery.spec.ts`
- `playwright.recovery.config.ts`
- `scripts/test-recovery.mjs`
- `scripts/lib/recovery-mock-configuration.mjs`
- `scripts/lib/recovery-mock-configuration.d.mts`

Documentation (four):

- `AUTH_RECOVERY_IMPLEMENTATION_REVIEW.md`
- `ARCHITECTURE.md`
- `PROGRESS.md`
- `supabase/IDENTITY_AUTH_API_TEST_PLAN.md`

No homepage, marketplace, login/signup/confirmation source, original Auth transports, frozen release, migration, database contract, dependency, lockfile or environment file was changed. Existing login wording remains accurate while live recovery is unavailable; its availability/navigation can be reviewed with eventual activation. Ghumne's current tokens, fonts, Input/Button/Field/BrandLink and reduced-motion behavior are reused; no imagery, animation library or global state dependency was introduced.

## Request and token/session flow

1. GETs are private/no-store/no-referrer/noindex and never call Auth, inspect an existing session or consume a recovery link. All query parameters are stripped to fixed clean recovery-page URLs. Neither screen accepts a `next`, user ID, role or redirect parameter. Footer destinations are fixed `/login` and, on invalid/expired/uncertain reset, `/forgot-password`.
2. Forgot-password submission validates/bounds email, trims it, then sends one same-origin JSON POST. Synchronous refs prevent double submissions before pending renders. The response clears email and focuses generic feedback. Eligible/ineligible/nonexistent accounts receive conditional wording that **does not claim existence or delivery**. Business rejections are flattened; unavailable/network/malformed/redirect responses stop without in-place or automatic retries. This is not a timing-resistance guarantee for all provider APIs.
3. The proposed email link is `https://ghumnenp.vercel.app/reset-password#token_hash={{ .TokenHash }}&type=recovery`. It is a **template requirement, not an applied dashboard change**. The fragment is captured once into a ref, immediately removed from browser history and never placed in React state, HTML, input values, local/session storage or error copy. Duplicate/extra fields, type email, access/refresh-token fragments, code-only links and redirect fields are rejected. The reset screen cannot be unlocked by a normal login cookie.
4. Before explicit submission, format detection is **not Auth verification**; the page says the link will be verified when submitted. Local password/mismatch errors preserve the in-memory hash so the user can correct fields without consuming it. Refresh/new document after scrubbing loses the hash and shows an invalid-link state; the user must reopen their own email. No token-restoration mechanism or persisted draft exists. Without JavaScript, reset has no usable form and no token is sent; the browser fragment cannot be scrubbed until JavaScript runs, but it is absent from HTTP requests and server HTML.
5. Explicit reset sends hash/type/new password/confirmation to its dedicated handler. It clears its one-shot token ref before awaiting the response. The server validates Origin, body, exact fields and reviewed policy **before any Auth operation**. Normal incoming Cookie/Authorization, client user IDs, roles and metadata are not consumed or forwarded.
6. The request-scoped server-only native Auth adapter supports only fixed operations: request email via POST `/auth/v1/recover` with fixed canonical `redirect_to`; verify via POST `/auth/v1/verify` with hardcoded type recovery; update via PUT `/auth/v1/user` with **only password**. Paths/methods/project/redirect are constructed internally, not supplied by the caller. Existing Supabase public configuration is validated and pinned to Ghumne. Native REST avoids SDK initialization, PKCE verifier storage, Auth listeners and background refresh/retry; original transports remain untouched.
7. Reset requires a successful `verify(recovery)` response with a consistent matching user/current JWT (subject, issuer, audience, expiry/not-before), then uses only that response's bearer for PUT. JWT decoding is a consistency check on a pinned TLS response, **not a signature verifier or authorization of a client-supplied JWT**. The provider validates the bearer again on PUT. No role claim is used. Invalid/expired/malformed verification never reaches PUT. The exact provider distinction between expired and used links is unavailable; UI truthfully combines them.
8. The adapter permits at most one request of each kind per operation. Requests use no-store, no redirects, credentials omit and 10-second abort limits; response JSON is capped at 256 KiB. Request bodies are capped at 16 KiB. Email 254/password 1,024 code-unit limits are resource bounds. Password minimum/group checks reuse existing signup rules and preserve password bytes. Generic catches keep raw provider responses, tokens, emails and password values out of logs/UI.
9. Signup/confirmation/password-login operations are not widened. The recovery flow emits **no Set-Cookie** and does not overwrite or refresh browser sessions. The returned recovery access/refresh tokens stay server-side for this request and are discarded; no SSR session, recovery cookie, encryption key or persistent application capability is introduced.
10. Verify and update are **two nontransactional Auth operations**. A link can be consumed and an Auth session created even if update fails. A password may change despite lost acknowledgement. Every uncertain update is terminal; it never automatically repeats verify, PUT, email, logout or cleanup. Temporary provider session records may remain until provider expiration; discarding the bearer is not revocation. Existing-session invalidation, password-change notifications, secure-password-change/nonce/MFA requirements and hosted token-type semantics require separately approved live verification. No “all devices signed out” promise is made.

## Configuration and activation holds

New **server-only nonsecret** variable `GHUMNE_RECOVERY_CONFIGURATION` is strict JSON with exactly:

- `status`: mock or reviewed; only reviewed can call the provider.
- `projectRef`: `enyfguwoqhcprqeuhain`.
- `recoveryRedirect`: `https://ghumnenp.vercel.app/reset-password`.
- `emailFlowReviewed`: true, only after separate verification/approval.
- `passwordPolicy`: null when Unknown, otherwise exact verified `{minLength, requiredCharacters: [{label, characters}]}` matching the supported signup policy representation.

Missing/invalid configuration holds both screens/handlers. **Mock status blocks all real operations even if a caller submits directly.** A reviewed mail configuration with null policy can permit a separately authorized recovery-email request, but reset remains held before verification; neither configuration is set here. A JSON flag is an operator gate, not independent proof of dashboard facts. Do not include credentials, tokens, email addresses or secret keys. Only policy/mock state goes into page props.

The isolated fixture uses **mock minimum 12 and a digit** solely for tests; those are **not Ghumne's actual password requirements**. Runtime never imports the fixture. No normal environment file or Vercel assignment was modified.

Before live use: verify actual password policy; SMTP/delivery, recipient restrictions and controlled inbox; recovery-template content; canonical Site URL and exact `/reset-password` redirect; deployment/domain accessibility; secure password change/reauthentication settings and abuse controls. The recovery template must use TokenHash/type recovery in the fragment, not the signup template/type email or a default access-token/code-only callback. No local recovery redirect is automatically enabled; development Origin is limited to exact localhost:3000, while the proposed email destination remains canonical HTTPS. CAPTCHA/leaked-password protection were last reported disabled; no bypass/challenge flow or protection guarantee is added. Infrastructure logging/redaction/integrations remain an independent release concern.

## Validation and evidence

Final counts and protection receipts are recorded in `PROGRESS.md` and ignored `test-results/auth-turn4c/validation-summary.json`.

Protection evidence: **178/180** starting source/config/migration/package hashes are unchanged; only the intended proxy/config edits differ. **All 160** Turn 4A protected hashes match. The older 112-file baseline retains 109 matches and the same three intentionally updated paths (proxy, config and Auth/API plan). Login/signup/confirmation, homepage/marketplace, all migrations and package manifests match this turn's baseline. Frozen release worktree is clean at **ad0eaced8b15e5edeb2ab175b98b283f93252da5**. Root generated Next declarations were restored byte-for-byte. A scan of **24 client JavaScript assets** found no server recovery configuration name, inert recovery password, recovery refresh token or test TokenHash value. No remote action was performed.

**692 unit tests /25 files passed** (96 new recovery checks). **87 local Production browser cases passed** (29 recovery +18 login +16 signup +8 confirmation +16 public/marketplace). Strict TypeScript, zero-warning lint, formatting of all 19 changed code/test/config files and the isolated Production build passed. The final 87-case rerun includes access/refresh-token fragment rejection and the trailing-slash logging refinement; it repeats the earlier 87 cases, not 174 distinct tests. No browser assertion failed or was retried. Windows server teardown required stopping only each identified test server after completion; both runners returned exit code 0.

- Unit coverage exercises the actual native adapter with globally intercepted fetch: existing/nonexistent account outcomes, Origin/strict-field/body/response bounds, wrong project, held/mock/unknown policy, normal-session bypass rejection, verify-before-update/bearer provenance, JWT consistency, expired/used/invalid verification, uncertain PUT, no logging/cookies and unchanged transport restrictions.
- Browser coverage intercepts successful/mutating outcomes before the local handler. It checks validation, duplicate guards, conditional email feedback, token scrubbing/no GET consumption, unsafe links/redirects, normal-cookie rejection, refresh lifecycle, terminal failures, keyboard/focus, native password-manager attributes, no-JS, both screens at 320/375/768/1440px with normal/200% text, 44px controls and axe. Actual third-party password managers and real providers were not tested.
- Login, signup, confirmation and public/marketplace Production regressions were rerun. Development commercial fixtures remain excluded; live inventory/inquiries are still disabled. The full development marketplace and intermittent full-homepage touch-focus suites were not rerun; their code is unchanged.
- Strict TypeScript, zero-warning lint, changed-code formatting and the isolated Production build were run. Test-only native fetch/HTTP blocking is independently preloaded into Next build/server; browser nonlocal HTTP is aborted. Traces are disabled and only inert values are used. These results are **not hosted Auth, API or RLS validation**.
- Screenshots: `test-results/auth-turn4c/screenshots/forgot-{320,375,768,1440}.png`, `reset-{320,375,768,1440}.png`, and `reset-success.png`. They show explicitly labeled mock mode. Fresh-document screenshots avoid stale enlarged-text capture dimensions.
- Windows teardown may need only the identified local test server stopped after all cases complete; no broad Node-process cleanup or hosted action is part of this workflow.

Reproduce locally:

```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
node scripts/test-recovery.mjs
```

The last command copies source into ignored `test-results/auth-turn4c/site`, uses inert public values/mock policies, blocks outbound HTTP and builds before running browsers at localhost:3126. It refuses a reused server; `--build-only` runs only the isolated build. No install, deployment, real key, environment file or hosted Auth operation is required. Format only the changed files, preserving unrelated work.

## Remaining limitations and approvals

Live email/reset and deployment remain **NO-GO** pending the checks above and separate authorization. No delivery, real OTP consumption, password mutation, session revocation or runtime API/trigger behavior has been verified. Future real email requests, recovery verification/session creation and password updates are distinct hosted effects requiring explicit scope. Cleanup and deletion remain separate approvals; an uncertain password change cannot be rolled back automatically. No new account, resend automation, logout, profile, agency/admin functionality, database changes or Turn 4D was implemented. Database recovery restoration remains untested; that is separate from this password-recovery feature.

Implementation was checked against installed Supabase Auth source and the official [password flow](https://supabase.com/docs/guides/auth/passwords), [recovery request](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail) and [OTP verification](https://supabase.com/docs/reference/javascript/auth-verifyotp) references. These do not verify this project's hosted settings.
