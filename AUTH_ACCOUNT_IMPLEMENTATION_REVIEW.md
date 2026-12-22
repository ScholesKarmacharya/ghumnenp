# Ghumne Turn 4D-B — personal account and current-device logout

Date: 2026-11-02. Target **enyfguwoqhcprqeuhain**; canonical origin **https://ghumnenp.vercel.app**. **Local preparation and isolated mocks only. No real profile read/write, logout, Auth operation, email, database command, deployment, push or hosted setting change. Deployment and live account activation remain NO-GO.**

## Before and after

| Area               | Before                                | Turn 4D-B                                                                                                                                                                                           |
| ------------------ | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account            | Absent                                | `/account` has a private/no-store document shell containing no user/profile data. A separately protected server endpoint verifies identity before returning its minimal projection.                 |
| Authorization      | Public session refresh only           | Request-scoped `getUser()` verification against pinned Supabase Auth, followed by a capability restricted to that user's profile. Cookie contents/metadata/JWT decoding do not establish identity.  |
| Profile edits      | No handler/types                      | Only display name; Unicode code-point limit matching migration 001; self-owned version-conditioned PATCH with conflict detection. No automatic profile creation.                                    |
| Logout             | Absent                                | Exact-Origin POST, explicit local scope, exact project-cookie cleanup and a server sign-out fence. Confirmed provider logout, local-only cleanup and uncertain client acknowledgement are distinct. |
| Navigation         | Login returns only `/` or `/packages` | Same allowlist, unchanged. A manual Your account link is added to the login footer. No automatic `/account` return target.                                                                          |
| Session continuity | No account UI coordination            | Token-free tab events, foreground/history/BFCache/cookie-change revalidation, stale-response generation guards and explicit-login recovery from a sign-out fence.                                   |

## Exact changed files (28)

New runtime files (12):

- `src/app/(auth)/account/page.tsx`
- `src/components/auth/account-panel.tsx`
- `src/components/auth/account-notice.tsx`
- `src/features/auth/account-policy.ts`
- `src/features/auth/account-events.ts`
- `src/lib/supabase/account-configuration.ts`
- `src/lib/supabase/account-client.ts`
- `src/lib/supabase/account.ts`
- `src/lib/supabase/logout.ts`
- `src/app/auth/account/route.ts`
- `src/app/auth/account/profile/route.ts`
- `src/app/auth/logout/route.ts`

Existing runtime integration (eight):

- `src/lib/supabase/database.types.ts` — manually reviewed profile-only types from migration 001; no hosted generation or alternate schema.
- `src/lib/supabase/password.ts` — clear an incoming sign-out fence only after a validated successful login.
- `src/lib/supabase/confirmation.ts` — clear an incoming fence only after successful explicit confirmation/session application.
- `src/components/auth/login-form.tsx` — token-free successful-login notification and manual account entry.
- `src/components/auth/email-confirmation.tsx` — token-free successful-confirmation notification.
- `src/app/(auth)/login/page.tsx` — fixed logout-outcome notice.
- `src/proxy.ts` — private account shell, fixed query sanitation and no refresh through a sign-out fence.
- `next.config.ts` — suppress account incoming URL logging in development.

Tests/tooling (four new):

- `src/tests/unit/auth-account.test.ts`
- `src/tests/e2e/auth-account.spec.ts`
- `scripts/test-account.mjs`
- `playwright.account.config.ts`

Documentation (four):

- `AUTH_ACCOUNT_IMPLEMENTATION_REVIEW.md`
- `ARCHITECTURE.md`
- `PROGRESS.md`
- `supabase/IDENTITY_AUTH_API_TEST_PLAN.md`

No homepage/marketplace, migration, package manifest/dependency, login redirect policy, original restricted transport or frozen Auth release payload was changed. Login/confirmation working-tree integration is intentionally limited to notifications, notices, navigation and fence deletion after existing success checks. Signup/recovery flows are unchanged. No agency/admin UI or permissions were activated.

## Server identity and profile boundary

1. The `/account` HTML/RSC is a public-to-fetch **empty private shell**, not a client-side authorization decision. It embeds no email, profile, roles, token or user ID. Every private read is independently protected by GET `/auth/account`; every edit by POST `/auth/account/profile`. Both use the same server-only DAL, including direct endpoint access and revalidation. Anonymous requests receive no private projection. This avoids streaming private data before an authorization check and avoids reusing it from cached HTML.
2. An incoming `ghumne-account-signed-out` fence denies account reads/edits immediately. No usable Ghumne session cookie yields anonymous. Missing/unreviewed configuration yields unavailable before client creation. Otherwise a fresh request-scoped SSR client calls **`auth.getUser()`**. Auth failure/unavailability, invalid identity, anonymous Auth identity or missing confirmation never opens the profile capability. No role is inferred from `getSession().user`, editable metadata or decoded claims.
3. Only a successful trusted user response authorizes profile transport. The profile GET always selects exactly `id,display_name,updated_at` and filters `id=verifiedUserId`, with the current session bearer and publishable key. Admins use the same self-only query, despite their intentionally wider SQL read policy. Returned rows must match the verified ID. Missing rows produce an explicit missing-profile response, never an INSERT/upsert or privileged repair.
4. DTO fields are only email from Auth, factual confirmation status, display name, timestamp and opaque revision. No raw Auth user, app metadata, roles, UUID, avatar or credentials enter the client projection. Ordinary users cannot select a different identity via a URL or form field.
5. The app types expose only `profiles`, prohibit profile INSERT and allow only `display_name` updates. They are derived locally from migration 001, not represented as freshly generated hosted evidence. Other tables/RPCs remain unavailable through this contract. Types supplement runtime validation and RLS; they do not replace either.
6. Profile POST repeats `getUser()` and the owner-constrained profile read. Its strict body is `{displayName, expectedUpdatedAt, revision}`. The last two values are concurrency conditions, **not editable database columns**. IDs, email, roles, avatar_url, created_at, updated_at and all other fields are rejected.
7. `displayName` permits empty optional names and Nepali/Unicode text, retains entered spacing, forbids control characters and counts Unicode code points up to 100, matching SQL `char_length`. Input's 200-code-unit cap permits 100 supplementary-plane characters. Text is escaped through React/native inputs; no HTML rendering is used.
8. Revision is SHA-256 of verified identity plus the exact timestamp, preventing a stale form from silently applying to a newly signed-in identity even if timestamps happen to match. It is **not an authentication token or replacement for RLS**. PATCH changes only display_name, with both verified ID and `updated_at=expectedUpdatedAt` predicates. Pre-check mismatch or zero affected rows returns 409, hiding the stale form and requiring explicit reload. The database retains ownership of updated_at through its existing trigger.
9. No service role, admin endpoint, role RPC, new grant, policy or schema is used. The new transport permits only scoped Auth user/refresh/JWKS operations and the authorized profile GET/PATCH; no audit/configuration/other-table access. Existing confirmation/password/signup/recovery transports are unchanged. Upstream URLs/methods/query/body fields are constrained, responses bounded and errors fixed/redacted. Terminal transport errors prevent SDK retry loops. Account operations share a 12-second deadline; individual network calls have 10-second limits and honor request cancellation. Cancellation is not a database rollback guarantee.

## Logout semantics and cookie behavior

- POST `/auth/logout` accepts only an empty JSON object. It uses existing exact canonical-Origin/same-Origin/cross-site protections and a bounded body; GET is 405 and cannot clear cookies. No client token, user ID, scope or redirect is accepted.
- The dedicated one-attempt transport permits only pinned POST `/auth/v1/logout?scope=local`. The SDK is explicitly called with `{scope:'local'}`. It cannot refresh an expired session, call global/others scope or reuse the existing broader transports. Only an actual 204 acknowledgement is classified as provider-confirmed logout.
- Every accepted local logout clears the exact Ghumne base session cookie and presented numeric chunks with host-only Path=/, SameSite=Lax and HTTPS Secure boundaries. Unrelated cookies and other projects' cookies are untouched. Absent/corrupt/expired sessions, held configuration and provider failures still permit local cookie cleanup, without claiming remote revocation. All tests use inert cookie data; no real browser/account was logged out.
- `signed_out` means provider acknowledgement plus local cleanup instructions. `local_signed_out` means local cleanup instructions only, with provider revocation unconfirmed. A lost/malformed/unsafe application response produces terminal uncertainty; the browser cannot claim Set-Cookie was received. None automatically retries. Acknowledged outcomes perform full replacement navigation to fixed `/login`; a token-free notice preserves the distinction there.
- Accepted logout also sets host-only **HttpOnly** `ghumne-account-signed-out=1`, SameSite=Lax, Secure on HTTPS, max age 400 days. It contains no identity/session token. A late old refresh response cannot remove this marker, so account DAL and public proxy refuse session use/refresh through it. Only successful explicit login/confirmation that received the marker clears it. Failed sign-in leaves it intact. This deliberately fails closed if logout races an already-started login; a fresh sign-in may be needed.
- The fence is browser/application protection, **not token revocation at every external API**. Access JWTs may remain valid until expiry; other devices remain outside local logout scope. Provider unavailability, stolen tokens, manual browser-storage deletion and provider session-policy behavior are not solved by this cookie. A new legitimate credential login is intentionally allowed. No sign-out-all-devices claim is made.

## Tab, cache and draft lifecycle

- `ghumne.account-signout.v1` stores only a small token-free event/nonce. BroadcastChannel, storage events and same-tab events coordinate hiding. Event data is not authorization; a forged event can trigger a recheck/hide, never grant account access.
- Login/confirmation success removes the local marker and emits session_changed; ordinary successful login does not introduce persistent storage. No credentials or private profile drafts are stored in local/session storage.
- Reads occur on mount, foreground visibility/focus, pageshow/BFCache, browser back/forward and supported cookie-name change events, plus a visible-tab periodic check. Account information is removed while revalidating; failed verification never falls back to old data. Hidden tabs immediately remove private data. Suspended tabs cannot process events until resumed, then must revalidate.
- Unsaved name drafts remain only in memory and may be restored after a same-revision foreground recheck. Identity/revision changes, hidden-tab cleanup, errors and sign-out discard them. Nothing silently applies a draft. All writes still reverify identity/version.
- Sign-out intent immediately clears private UI, aborts pending reads and increments a generation counter. Older read/save responses are ignored. The HttpOnly server fence addresses stale refreshed cookies independently of client events. CookieStore support varies; events are supplemented by foreground and periodic checks.
- Requests already accepted before logout can still finish server-side. Aborting fetch or hiding UI does not undo a committed name update. Uncertain saves stop and require a read-only reload before another manual save. No automatic write retry or rollback is promised.

## Activation and remaining approvals

New server-only, nonsecret `GHUMNE_ACCOUNT_CONFIGURATION` is strict JSON with `status` mock/reviewed, `projectRef` exactly enyfguwoqhcprqeuhain and `identityApiReviewed:true`. Missing/invalid/mock configuration makes no hosted account/profile/logout-provider call. Mock status labels the UI; fixture identity data exists only in browser/unit tests, never runtime data. Cookie-only local cleanup remains available because it is a privacy action, not a hosted mutation. No environment file or hosted variable was changed. A reviewed flag is an operator gate, not independent proof of hosted security.

Before real activation: separately verify environment provenance, deployed code, email/identity requirements, signed-session getUser behavior, effective Data API profile privileges/RLS, logout scope/revocation/cookie/race behavior and logging privacy. Profile edits/logout have real persistent effects and need separate explicit test/account/cleanup scopes. No additional migration is required for this minimal feature; 002–009 remain held. Password policy remains Unknown and signup/reset remain gated; account editing does not bypass those gates. No booking, saved-trip, avatar, account-deletion, agency/admin or audit-write feature was invented.

## Local validation and evidence

Final results: **765 unit tests /26 files passed**, including 73 new account/security cases. **119 local Production browser cases passed**: 32 account, 29 recovery, 18 login, 16 signup, eight confirmation and 16 public/marketplace regressions. Strict TypeScript, zero-warning lint, formatting of all 24 changed code/test/tooling files and isolated Production build passed. The final complete browser run exited 0; the separate fresh-server public run also passed all 16. These repeat executions are not additional unique tests. Details are recorded in `PROGRESS.md` and ignored `test-results/auth-turn4db/validation-summary.json`.

Protection: 182/190 starting source/config/migration/package hashes match. Only the eight listed existing runtime integration paths differ. Captured homepage/marketplace, migration, package-manifest and original restricted-transport hashes match. Generated Next declarations were restored exactly. Frozen Auth worktree is clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`. All 25 client JavaScript assets contain none of the checked server configuration, inert password/refresh/signature or synthetic email markers. This targeted scan supplements review; it is not a guarantee against every possible disclosure.

Unit tests use the actual installed SDK with intercepted HTTP; browser success/mutation responses are intercepted before the local handler. The isolated Next build/server independently preload outbound fetch/HTTP blocking; browser nonlocal requests are blocked, traces disabled and only inert data is used. No real Data API operation or RLS proof follows from a mocked response.

Coverage includes getUser-before-profile, forged cookie metadata, admin self-only selection, missing profiles, held/wrong-target configuration, confirmation state, strict fields, Unicode boundaries, optimistic races, lost writes, local/global scope restriction, cookie chunks/unrelated cookies, expired/corrupt sessions, strict provider acknowledgement, server fences, failed/successful reauthentication, cross-tab notification, history/BFCache, late responses and keyboard/axe/44px/200% reflow at 320/375/768/1440px. Existing Auth and Production public/marketplace regressions are included. Full development marketplace and the historical full-homepage touch-focus suite are outside this rerun.

Screenshots: `test-results/auth-turn4db/screenshots/account-{320,375,768,1440}.png`; these show labeled synthetic identity data. Reproduce with `npm.cmd run test`, `npm.cmd run typecheck`, `npm.cmd run lint` and `node scripts/test-account.mjs`. The last command builds only an ignored isolated source copy with inert values, mock gates and outbound blocking; no install, deployment or credential file is required. `--build-only` stops after that build.

Initial corrections: refusal errors exposed SDK retry delays, so fixed terminal errors now prevent retries; a test-only header-union typing issue was corrected. The first two-tab test timed out after private UI was already hidden; explicit navigation assertions and fixture-managed page cleanup passed the focused rerun. Earlier complete runs reached 101 Auth passes before homepage smoke timed out waiting for load. Diagnostics found a pending optimized hero WebP request despite rendered homepage DOM; native Sharp encoding worked and all 16 unchanged public tests passed on a fresh server. The account login-notification test now explicitly requests the existing allowed `/packages` destination and waits for that navigation rather than abandoning an unnecessary homepage image navigation. Its first changed mock destination correctly failed the existing response/next mismatch guard until the test requested the same allowed destination. No application redirect policy or homepage code/test was changed. The final complete 119-case run passed, including both additional visibility and delayed-save regressions. The exact cause of the old optimizer's stalled in-flight request was not independently established, and the failed runs are not represented as passes. Windows test-server teardown uses only the identified local server process after completed checks.

No hosted security, restoration or Production readiness pass is claimed. Frozen Auth release remains a separate immutable payload; this working-tree implementation is not committed or deployed.
