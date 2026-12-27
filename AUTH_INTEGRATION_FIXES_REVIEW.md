# Ghumne Turn 4H-A — local Auth integration fixes

Date: 2026-11-02. Target **enyfguwoqhcprqeuhain**; canonical application origin **https://ghumnenp.vercel.app**. Local source and isolated mocks only. **No hosted request, account, mail, SQL, cleanup, settings change, push, deployment or release commit. Deployment remains NO-GO.** Full connected Auth-journey testing and release preparation have not begun.

## Before and after

| Area                      | Before                                                                                                | After                                                                                                                                                                                                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Signed-out tab visibility | Hidden state unconditionally became loading; the fence prevented a subsequent read from completing it | Hidden tabs still clear private data, but preserve signed-out, pending logout and uncertain outcomes while fenced. Foreground events cannot restart private reads or a logout request.                                                                                                                 |
| Login navigation          | Existing signup/recovery routes were unlinked and availability copy was fixed                         | Forgot password and registration links open their actual screens, with held/mock/reviewed messaging derived from validated server configuration. Reviewed mail with no password policy does not claim reset readiness.                                                                                 |
| Signup guidance           | Suggested another sign-in after choosing Confirm email                                                | Describes confirmation as starting a session after successful verification; delivery/account-existence outcomes remain conditional.                                                                                                                                                                    |
| Confirmation              | Less strict trusted-session checks; success led only to discovery                                     | Uses the existing login session-consistency checks before cookie application, with additional UUID/date/bearer checks. Success explains that another sign-in is unnecessary and offers a manual account link. Error states offer sign-in for already-confirmed accounts without claiming verification. |
| Public account entry      | Account accessible principally from login                                                             | One neutral Account link in shared desktop/mobile navigation. No session/cookie inference, role labels, private details or prefetch; the account DAL still authorizes independently.                                                                                                                   |
| Recovery email            | Contract documented, no separate candidate file                                                       | Reviewable uninstalled HTML proposal with the exact existing recovery fragment and a separate prerequisite/privacy review.                                                                                                                                                                             |

Login and confirmation return destinations remain exactly `/` and `/packages`; default destinations are unchanged. No automatic `/account` redirect was added. Manual account links are distinct from return-URL authorization. Homepage sections, editorial/search/planning logic, marketplace state/contracts and inventory behavior are preserved; the only public layout integration is the approved neutral Account navigation entry.

## Exact changed files (26)

Runtime — ten paths:

- `src/components/auth/account-panel.tsx` — preserve fenced outcome on visibility changes; keep existing hiding/generation guards.
- `src/components/auth/login-form.tsx` — accessible recovery/signup links and gate-specific explanations; credential submission unchanged.
- `src/app/(auth)/login/page.tsx` — derive only availability modes/reset readiness from server configuration; no password policy serialized into login props.
- `src/components/auth/signup-form.tsx` — correct conditional confirmation/session guidance.
- `src/components/auth/email-confirmation.tsx` — accurate success copy, manual account link and error-state sign-in path.
- `src/components/layout/navigation.ts` — neutral Account item only.
- `src/components/layout/site-navigation.tsx` — disable prefetch on that account entry; menu/focus/active-section logic unchanged.
- `src/lib/supabase/session-response.ts` — shared server-only trusted-response consistency checks extracted from the existing login validator.
- `src/lib/supabase/password.ts` — retain the existing isCurrentPasswordSession export as an alias; password transport/client/cookie behavior unchanged.
- `src/app/auth/confirm/verify/route.ts` — validate current matching session, identity/date and bearer type before applying staged cookies.

Tests/tooling — ten paths:

- `src/tests/unit/auth-integration-links.test.ts` — held/mock/reviewed configuration, null reset policy, navigation/return separation and inert template validation.
- `src/tests/unit/auth-confirmation.test.ts` — malformed/expired/mismatched trusted responses and no failure cookies/logging.
- `src/tests/unit/auth-account.test.ts` — compare the captured fixture token rather than regenerating a time-based token during assertion.
- `src/tests/e2e/auth-account.spec.ts` — stored/remote signed-out, uncertain and pending logout visibility regressions; existing account privacy cases retained.
- `src/tests/e2e/auth-login.spec.ts` — new links and availability semantics, retaining standalone held-mode compatibility.
- `src/tests/e2e/auth-signup.spec.ts` — post-signup copy without an unnecessary second-login instruction.
- `src/tests/e2e/auth-confirmation.spec.ts` — successful-session copy and manual account/unchanged discovery destinations.
- `src/tests/e2e/auth-integration-fixes.spec.ts` — read-only navigation, keyboard, 44px controls, axe and normal/200% reflow/screenshots at 320/375/768/1440px.
- `scripts/test-auth-integration-fixes.mjs` — isolated source copy, inert values, mock gates and outbound-blocked build/server.
- `playwright.auth-integration-fixes.config.ts` — existing Auth/public suites, the focused additions and unchanged full homepage regression; no server reuse, traces off.

Template/documentation — six paths:

- `supabase/auth-api/templates/reset-password.html` — proposal only; no activation or real message.
- `supabase/auth-api/RECOVERY_EMAIL_TEMPLATE_REVIEW.md` — exact contract, privacy, redirects and hosted gates.
- `AUTH_INTEGRATION_FIXES_REVIEW.md` — this report.
- `ARCHITECTURE.md` — local integration update.
- `supabase/IDENTITY_AUTH_API_TEST_PLAN.md` — local-only evidence/unchanged approval boundaries.
- `PROGRESS.md` — final observed results and protection evidence.

## Security decisions

The visibility fix never removes a fence or restores cached identity. Normal hidden tabs still discard profile/draft state and verify again on return; fenced tabs retain their explanatory outcome. Existing tab events, HttpOnly server fence, explicit reauthentication, request cancellation and stale-response generations are retained. Regression cases assert no additional profile reads/mutation retry and no private identity in HTML.

Availability is presentation, not authorization: only validated server configuration supplies login modes, and existing server signup/recovery handlers still enforce their own gates. No operator configuration, unknown hosted password policy or public environment value was changed. Mock values exist only in the isolated harness/tests. The server account route remains self-only and fail closed; public navigation discloses no authentication state or permissions.

Only the pure current-confirmed-session validator is shared. Its existing login behavior/export is preserved. Confirmation now checks that SDK session expiry and JWT expiry/not-before are current, subject/user/session identities agree, issuer matches Ghumne and audience contains authenticated, with bounded well-formed token structure and a refresh token. UUID, confirmed-date and bearer-type checks also run. These are consistency checks on the pinned TLS provider response, **not a general JWT signature verifier or a client-claim authorization mechanism**. Private account access still independently requires getUser().

Confirmation's TokenHash/type-email payload, Origin/body bounds, redirect allowlist, single explicit verification, trusted transport and staged cookie adapter are unchanged. Unsafe/incomplete results return fixed unavailable feedback without applying staged cookies or clearing an existing sign-out fence. Password-login, signup, recovery and account transports retain their capabilities. Existing profile types, SQL/RLS and migrations are unchanged.

No full signup→email→confirmation→login→account test, stateful Auth service emulator or actual email/session/API integration was introduced. This batch exercises focused screen/link/state regressions and existing separately mocked operations only. Hosted delivery, signed JWTs, cookies/permissions and provider session behavior remain unverified.

## Local validation

**785 unit tests /27 files passed** (20 new cases: seven gate/navigation/template tests and 13 confirmation-response tests). **126 Auth/public-marketplace browser cases passed**, exit 0: 34 account, five focused navigation/reflow, 29 recovery, 18 login, 16 signup, eight confirmation and 16 public/marketplace. Seven browser cases are new; several existing cases gained assertions. Strict TypeScript, zero-warning lint, changed-file formatting and isolated Production build passed. No full connected Auth journey was tested.

Protection checks: **226/244** starting source/config/migration/script/document hashes match. The 18 differences are exactly the listed 15 existing code/test integrations plus three existing documentation updates; eight new paths complete the 26-file task. All migration, package-manifest, homepage section/style/planning, marketplace and original transport hashes match. Root generated Next declarations were restored exactly. The existing login validator's extracted body was compared against the baseline-matching prior isolated source and is unchanged. Frozen Auth worktree remains clean at **ad0eaced8b15e5edeb2ab175b98b283f93252da5**. All **25 client JavaScript assets** contain none of the targeted server-configuration or inert credential/identity markers; this limited scan is not a universal leak guarantee. No source/environment/dependency or hosted configuration outside the task was changed.

The unchanged full homepage suite ran separately: **24 passed, one failed**, exit 1. At `homepage.spec.ts:410`, the reduced-motion case expected an immediate zero running-animation count and observed three. Its earlier focus/highlight/transform/hero-animation assertions passed. The original touch-focus and clock/highlight tests passed this run; historical intermittency remains unresolved. Three nonmutating local diagnostic samples recorded only pending CSSTransitions with 0.01ms duration (11, 11 and three immediate transitions); each settled to zero after existing animation finished promises. This supports a timing-sensitive instantaneous assertion, without proving every possible motion issue absent. Source `globals.css` already sets reduced-motion transitions to 0.01ms and was not changed. No homepage source/test fix, timeout change, weakened assertion or retry-to-pass was applied. Evidence: `test-results/auth-turn4ha/reduced-motion-diagnostic.json` and the retained homepage failure context. Diagnostics are not additional passing tests. **Across distinct browser cases: 150 passed, one failed /151 executed; the complete browser suite is not green.**

Observed final counts and protection receipts are recorded in `PROGRESS.md` and ignored `test-results/auth-turn4ha/validation-summary.json`; exact task hashes are in `changed-files.json`. Screenshots are under `test-results/auth-turn4ha/screenshots`, including login and Account entry at four widths, account states and the uncertain-return state. Normal and 200% text, no horizontal overflow, keyboard, screen-reader labels and axe checks are part of the focused cases. Automated axe does not replace manual assistive-technology/device testing.

Reproduce with `npm.cmd run test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `node scripts/test-auth-integration-fixes.mjs`. The last command builds only an ignored isolated copy with inert public values/mock gates and server fetch/HTTP blocking, then runs local browsers with nonlocal traffic blocked. `--build-only` stops after the build. No root credential/environment file is copied; no installation or hosted access is required. The final browser result may be recorded as separate Auth/public and homepage runs; repetitions are not additional distinct cases.

For the same separate browser selections, use `node scripts/test-auth-integration-fixes.mjs "auth-|feedback-production|marketplace-.*production"` and `node scripts/test-auth-integration-fixes.mjs homepage.spec.ts`. The default includes both selections and retains the known homepage failure. The reduced-motion assertion requires a separately approved homepage follow-up, preserving its focus/highlight and real reduced-motion checks; do not add arbitrary sleeps or remove the assertion.

An initial existing account unit assertion crossed a clock second; it now compares the exact captured fixture token while preserving the ownership/header assertion. Initial TypeScript/build checks also found a new fixture inferred token_type as string; the fixture now correctly uses the SDK's bearer literal. These failures are not counted as passes. Windows server teardown may require stopping only the identified test-server process after all assertions have completed; no broad Node-process cleanup is used.

## Remaining limits

Live signup/recovery/reset/account activation and deployment remain held. Hosted password minimum/character groups remain **Unknown**. Mail/recipient/inbox/template/redirect settings, HTTPS cookie persistence, signed-JWT/RLS/API permissions, full connected journeys, actual BFCache/device/assistive-technology behavior, logging provenance, immutable full-Auth release and rollback eligibility remain pending. The historical homepage touch-focus intermittency is not repaired in this batch; any observed regression outcome is recorded explicitly. Already-accepted writes can complete after client abort, and access JWTs may outlive local logout. Recovery restoration is untested. No agency/admin functionality was added and no later task was started.
