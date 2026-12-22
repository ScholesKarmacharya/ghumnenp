# Ghumne Turn 4B — traveler registration, local implementation

Date: 2026-11-02. Target remains **enyfguwoqhcprqeuhain**, origin **https://ghumnenp.vercel.app**. **No real signup, login, email, hosted HTTP request, database operation, deployment or settings change ran. Live signup and deployment remain NO-GO.**

## Before and after

| Area | Before | Turn 4B |
| --- | --- | --- |
| Registration | No screen or operation | Responsive `/signup` using existing Ghumne primitives. Unknown policy renders “Registration is not open yet”, with no credential form. |
| Form | Absent | Email/password/confirmation only, native username/new-password autocomplete, independent visibility buttons, associated errors and first-error focus. No profile or role fields. |
| Submission | Absent | Separate POST `/auth/signup`, exact-origin protection, strict fields, bounded requests and one permitted upstream operation. |
| Outcome | Absent | Conditional “Check your email”; no delivery, creation or verification claim. Uncertain outcomes stop without automatic or in-place retry. |
| Confirmation | Explicit fragment TokenHash verification | Reused unchanged. No resend, code-only callback, automatic consumption or alternative session flow. |
| Activation | Hosted password policy unknown | Held by default. Owner approved explicitly labeled mock policies only. Mock mode displays the form but the server refuses Auth calls. |

## Exact changed files (19)

Application:

- `src/app/(auth)/signup/page.tsx`
- `src/components/auth/signup-form.tsx`
- `src/features/auth/signup-policy.ts`
- `src/app/auth/signup/route.ts`
- `src/lib/supabase/signup-configuration.ts`
- `src/lib/supabase/signup-fetch.ts`
- `src/lib/supabase/signup.ts`
- `src/proxy.ts` — signup privacy, no prior-session refresh and query sanitation only.
- `next.config.ts` — exclude signup request URLs from development request logging.

Tests/tooling:

- `src/tests/unit/auth-signup.test.ts`
- `src/tests/e2e/auth-signup.spec.ts`
- `playwright.signup.config.ts`
- `scripts/test-signup.mjs`
- `scripts/lib/signup-mock-configuration.mjs`
- `scripts/lib/signup-mock-configuration.d.mts`

Documentation:

- `AUTH_SIGNUP_IMPLEMENTATION_REVIEW.md`
- `ARCHITECTURE.md`
- `PROGRESS.md`
- `supabase/IDENTITY_AUTH_API_TEST_PLAN.md`

No dependency, lockfile, environment file, database contract, migration, homepage, marketplace, login or confirmation source changed. Existing login wording accurately says registration is unavailable while live signup remains held. The frozen Auth release is separate and does not include this batch.

## Flow and security decisions

1. GET is dynamic/private/no-store/no-referrer/noindex and never refreshes old sessions. All signup query parameters are removed by a 303 to a fixed clean URL before rendering. No raw email/password/token/return parameter enters page props. Signup accepts no return destination. Confirmation retains its existing exact `/` and `/packages` allowlist, defaulting to `/packages` in this checkout.
2. Server-only configuration supplies policy/readiness. Missing, invalid or unknown configuration holds the screen and returns 503 from POST with zero SDK calls. **Mock status cannot authorize the handler**, even via a direct submission. It labels the UI demonstration explicitly.
3. The form is disabled before hydration, with a visible JavaScript explanation that remains without JavaScript. A synchronous ref prevents duplicate submits before pending renders; pending disables the fieldset. Native show/hide buttons preserve password values and announce visibility.
4. Email is trimmed; passwords are never trimmed, normalized or lowercased. Passwords stay in native refs/FormData rather than React state, URLs, storage or page props. Errors describe/focus fields. Server validation also checks confirmation equality, then removes confirmation before the upstream call. Roles, metadata and extra fields are rejected.
5. POST requires an exact approved Origin matching the request URL, rejects cross-site provenance, accepts JSON only and forbids endpoint queries. Body limit is **16 KiB**. Email length 254 and password length 1,024 UTF-16 code units are resource limits, not hosted strength claims. Minimum length counts Unicode code points; required sets come only from configured policy. No guessed hosted minimum/group is supplied.
6. A request-scoped Supabase JS client uses the existing publishable-key configuration pinned to Ghumne. Persistence, refresh and URL detection are disabled. Implicit mode avoids creating an SSR PKCE verifier because the proposed email template and existing verifier use TokenHash. There is no cookie adapter, old-session input, application Auth listener, role decision or database call. A separate transport permits **one POST only** to pinned `/auth/v1/signup`, with the exact fixed confirmation redirect; every other host/method/operation, fragment or extra query field fails closed. Existing password and confirmation transports are unchanged.
7. Requests are no-store, reject redirects and use a 10-second timeout. Responses are bounded at **256 KiB**. Raw provider errors/user objects never reach UI or logs. Session/token-bearing and malformed responses are rejected before SDK handling. Pending-user results reduce to a constant internal acknowledgement, not a real user ID. Known existing-account rejection and obfuscated success produce the same conditional notice without identities/email. This does not prove timing resistance or protect the independently reachable public Supabase endpoint.
8. Signup emits **no Set-Cookie**, never signs in and preserves prior browser cookies. A pending acknowledgement is not proof of account creation or email delivery. The form clears credentials, removes itself and focuses the outcome. Unknown responses do the same, without automatic retry, cleanup, resend or logout. Deliberately revisiting the page is a new attempt and could duplicate mail after an uncertain outcome.
9. Only later explicit confirmation can verify TokenHash and stage a session through the existing SSR adapter. Migration 001's Auth trigger owns profile/traveler-role creation; it never comes from signup metadata. Real Auth/trigger/API behavior remains unverified despite the prior rollback-only SQL identity pass.

## Configuration and confirmation prerequisites

**Current state: held.** Owner reports hosted password settings **Unknown**, and approved mock policy only. No environment file or hosted setting was changed.

New nonsecret **server-only** variable: `GHUMNE_SIGNUP_CONFIGURATION`. Strict JSON requires exactly:

- `status`: `mock` or `reviewed`; only reviewed permits the handler.
- `projectRef`: exactly `enyfguwoqhcprqeuhain`.
- `confirmationRequired`: exactly `true`.
- `confirmationRedirect`: exactly `https://ghumnenp.vercel.app/auth/confirm`.
- `emailFlowReviewed`: exactly `true`.
- `passwordPolicy`: `minLength` integer 1–128; `requiredCharacters` up to eight exact `{label, characters}` sets. Supply no group unless it matches verified hosted requirements. Unsupported policies require local review rather than approximation.

This operator gate is **not independent verification**. Do not set reviewed status just to enable the form. Do not place credentials, emails or tokens in it. It is not `NEXT_PUBLIC_*`; only policy and mock status enter page props. Existing public URL/publishable-key variables are still needed for an eventual real operation.

The isolated executable fixture uses **status mock**, **minimum 12** and **a digit**. Those are test choices, **not Ghumne's policy**. Only the isolated runner supplies them. Unit configurations marked reviewed are synthetic fixtures with global HTTP interception. Runtime never imports the mock fixture.

Before activation, verify actual password settings, SMTP/delivery, recipient restrictions, controlled inbox, confirmation requirement and abuse controls. Review and separately approve canonical Site URL and exact confirmation redirect. The prepared signup template must carry a fragment, for example `https://ghumnenp.vercel.app/auth/confirm#token_hash={{ .TokenHash }}&type=email`. Do not substitute a query TokenHash, ordinary default confirmation link or code-only PKCE callback. The fixed `emailRedirectTo` alone does not install that template or prove delivery. Proposed templates/URLs remain unverified/unapplied in hosted Supabase. Localhost signup requests are accepted only at exact localhost:3000 in development; the proposed email destination remains canonical HTTPS, not automatically switched to a local callback.

Hooks None remains the last owner-confirmed finding. CAPTCHA and leaked-password protection were reported disabled; no challenge support or protection promise is added. Re-review abuse controls before launch.

## Validation and screenshots

- **596 unit tests /24 files passed**: 67 new signup checks, including installed SDK behavior with intercepted HTTP, strict transport/Origin/body/policy/field checks, held/mock SSR states, no cookies, role injection refusal, account ambiguity, redaction, wrong target and one-attempt behavior.
- **58 local Production browser cases passed**: 16 signup +18 unchanged login +8 unchanged confirmation +16 unchanged public/marketplace checks. Covers valid/invalid fields, pending duplicates, conditional email state, service/network/malformed/redirect uncertainty, keyboard/visibility, native password-manager attributes, query sanitation, no prior refresh and no-JS. Actual third-party password managers were not tested.
- Normal/200% text, no horizontal overflow, 44px controls and axe WCAG checks passed at **320/375/768/1440px**. Screenshots show the labeled mock mode, not live registration.
- Strict TypeScript, zero-warning lint, changed-code formatting and isolated Next Production build passed. Initial TypeScript issues in the new fixture declaration/test header union were corrected. No browser assertion failed or retried.
- Successful browser signup responses are intercepted before the local handler. Units intercept the actual SDK HTTP. Next build/server independently preload the existing outbound fetch/HTTP blocker; browser nonlocal requests are aborted and traces disabled. All credentials/keys are inert. These are **not hosted Auth/security results**.
- Screenshots: `test-results/auth-turn4b/screenshots/signup-{320,375,768,1440}.png` and `signup-check-email.png`. Desktop/mobile images were visually inspected.
- Production marketplace fixture exclusion/unavailable checks passed. Full development marketplace and the intermittent full-homepage touch-focus suite were not rerun; source is unchanged.
- Windows teardown required stopping only the identified test server after all 58 cases completed; runner exit was 0.
- Final hash check: **167/169** starting source/config/migration files are unchanged; the only differences are the intended proxy/config integration edits. **All 160** Turn 4A protected hashes match. Of the older Turn 3C 112-file baseline, 109 match; the three continuing differences are proxy/config and the Auth/API plan's local-status note, already intentionally changed during Turn 4A. Login/confirmation source, homepage/marketplace and all migrations match this turn's baseline. Frozen release worktree is clean at **ad0eaced8b15e5edeb2ab175b98b283f93252da5**. The generated root `next-env.d.ts` was restored byte-for-byte to its starting content. A final isolated build after the added held-page tests also passed.

Reproduce without an environment file or real key:

```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
node scripts/test-signup.mjs
```

The last command copies source to ignored `test-results/auth-turn4b/site`, builds with inert values/mock policy/outbound blocking, then runs a local Production test server. It does not install, deploy or contact hosted services; it refuses a reused server. `--build-only` runs just the isolated build. Check formatting on changed files only; do not reformat historical work.

## Remaining limits and approvals

Live signup and deployment remain **NO-GO**. Verify policy, mail/inbox, exact template/URL and release readiness before reviewed configuration. No real delivery, confirmation, session persistence, profile/role trigger or API/RLS integration was tested. No hosted security pass follows.

A future signup can persist an Auth user, trigger-created profile/traveler role, mail, logs, rate-limit state and other platform records; a lost acknowledgement cannot be rolled back by this screen. Read-only identifier reconciliation precedes separately approved cleanup. Scope approval is not deletion approval.

Deployment/release, Vercel configuration, Supabase URL/template/protection changes, real signup/email, runtime API writes, role fixtures and cleanup retain separate approval gates. Recovery remains untested. Migrations 002–009 remain held; none is required by this frontend. Resend, recovery, profiles, agency/admin onboarding and Turn 4C remain outside scope.

Reference behavior was checked against the installed SDK and [Supabase signup documentation](https://supabase.com/docs/reference/javascript/auth-signup) and [password-security documentation](https://supabase.com/docs/guides/auth/password-security); those documents do not establish this project's actual configuration.
