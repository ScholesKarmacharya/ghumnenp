# Ghumne confirmation implementation and URL review - LOCAL ONLY

Updated 22 October 2026 for **enyfguwoqhcprqeuhain**. Canonical origin supplied by owner: **https://ghumnenp.vercel.app**. This task implements local application code; it does not prove that the deployed build contains it. No Vercel deployment, hosted Auth/API request, signup/email, cleanup, setting change or SQL execution occurred.

**Final review checkpoint:** [deployment/security decision, environment matrix and exact rollback procedure](CONFIRMATION_DEPLOYMENT_REVIEW.md). Corrected an SDK asynchronous session-refresh error logging path with a redacted/bounded server transport;327unit tests and15relevant production-browser checks now pass after that correction, with TypeScript/lint/build. Local code GO; **deployment NO-GO** until exact project/env/release/rollback evidence and separate authorization. The earlier314/34counts below remain the preceding implementation checkpoint. All hosted configuration and mail gates are unchanged.

## Current facts

| Item                                             | Evidence/status                                                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Canonical deployed origin                        | https://ghumnenp.vercel.app, owner confirmed; new build not deployed by this task                                               |
| Current hosted Site URL                          | http://localhost:3000, owner confirmed; unchanged                                                                               |
| Current Additional Redirect URLs                 | None, owner confirmed; unchanged                                                                                                |
| Auth Hooks                                       | None, owner confirmed                                                                                                           |
| CAPTCHA / leaked-password protection             | Disabled / disabled, owner confirmed; unchanged                                                                                 |
| Email signup / confirmation                      | Enabled / required, earlier read-only evidence                                                                                  |
| Templates                                        | Default Supabase templates previously displayed; prepared replacements below have **not** been applied                          |
| SMTP / recipient restrictions / controlled inbox | **Pending**. Template display does not prove the delivery provider or permission to send                                        |
| Approved hosted confirmation redirect            | Still pending approval/configuration; providing the domain did not authorize settings or test execution                         |
| Local application                                | Confirmation screen, POST verification and session proxy implemented and locally tested; prior no-handler finding is superseded |

See [machine-readable owner findings](dashboard-findings.json). Existing private run packets/settings are not rewritten. The database remains a dedicated development target; a Vercel production build is not approval to accept production marketplace users.

## Implemented flow

1. The approved candidate email links to `/auth/confirm#token_hash=...&type=email`. The **fragment** is not sent in the HTTP GET URL. GET/HEAD previews and rendering do not consume a token.
2. The branded client screen immediately removes fragment/search from browser history. The opaque, bounded token stays in a component ref, not HTML, React state, localStorage, sessionStorage, analytics or a query string. JavaScript is required; a noscript message explains that nothing has been verified.
3. The user chooses **Confirm email**. One JSON POST goes to `/auth/confirm/verify`; a synchronous single-attempt guard prevents double submission. No automatic verification/retry/resend occurs. Browser errors and unexpected responses produce fixed text only.
4. The Node Route Handler checks exact same-origin provenance: canonical HTTPS, or exact http://localhost:3000 **only outside production**; cross-site requests are rejected. It ignores forwarded host hints, caps JSON bodies at2KB, rejects URL query payloads/unknown fields, accepts email confirmation only and validates the destination against `/` and `/packages`.
5. A request-specific Supabase SSR client uses only the configured publishable key and **pins the Ghumne Supabase origin**. It performs one verifyOtp({token_hash,type:'email'}) POST with no-store, TLS verification, no redirect following and a10-second timeout. No service key, Auth Admin method, role provision, profile write or alternate schema is used.
   The shared server-only Auth transport now bounds/parses responses and redacts failures before SDK internals can log them. Known confirmation/refresh/session error codes and HTTP status remain; unknown messages/codes do not escape. Confirmation remains single-attempt; normal SDK session-refresh behavior is distinct and is not the staged test harness. This transport cannot call signup, logout, Admin, SQL or marketplace endpoints.
6. SDK cookie writes are staged. A confirmed user/session with matching UUIDs is required before committing host-only, SameSite=Lax cookies: Secure on HTTPS; non-Secure only on permitted local development. Prior cookie values are not loaded/refreshed during confirmation; their names are retained to remove stale chunks on success. Failure discards all staged changes and preserves existing browser cookies.
7. Success, invalid-link, expired/already-used and unavailable/uncertain states are rendered without raw SDK messages, email, account ID, JWT or tokens. No configuration/account-access claim is inferred from a status supplied in the URL. Continue links are validated existing local routes; there is no arbitrary `next` redirect.

### Source files

- `src/features/auth/confirmation-policy.ts`: canonical origins, bounded payload/fragment parsing, destination/cookie allowlists, privacy/cache headers.
- `src/app/auth/confirm/page.tsx`, `src/components/auth/email-confirmation.tsx`: responsive Ghumne screen, explicit confirmation and fixed states. Auth links do not prefetch authenticated pages.
- `src/app/auth/confirm/verify/route.ts`, `src/lib/supabase/confirmation.ts`: POST-only verification, staged cookie management, redacted outcomes. There is deliberately no unused OAuth/PKCE `/auth/callback` endpoint.
- `src/proxy.ts`: Next16 proxy wired to the existing session helper. Anonymous discovery needs no Auth call or even configured Supabase credentials. Only matching project session cookies cause refresh; confirmation paths skip prior-session refresh. Session-bearing/Auth responses use private no-store/no-referrer headers. Proxy is not a role or route-authorization guard.
- `next.config.ts`: Auth request URL logging suppressed in development. Normal production email flow keeps the token out of request URLs. A manually supplied legacy query token is rejected/scrubbed to a fixed trusted URL; upstream infrastructure may already have seen such an unsupported URL, so deployment observability must not record Auth bodies, cookies or raw URLs. No application token/error logging was added.

Existing browser/server factories, marketplace queries and identity database types remain intact. No login/signup/password-reset/dashboard UI, OAuth flow or role authorization was invented. Future protected routes still need actual user/role checks and RLS. Session cookies must remain accessible as required by the browser/SSR architecture; this is not an HttpOnly-only session redesign.

## Exact proposed dashboard configuration - NOT APPLIED

| Intended use                                                              | Site URL                      | Additional Redirect URLs                                                            | Prepared template                                                                                     |
| ------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Deployed testing on the existing dedicated Ghumne development project** | `https://ghumnenp.vercel.app` | `https://ghumnenp.vercel.app/auth/confirm` and `http://localhost:3000/auth/confirm` | `templates/confirm-signup.html` for the planned HTTPS harness lane                                    |
| Local-only manual application development                                 | `http://localhost:3000`       | `http://localhost:3000/auth/confirm`                                                | `templates/confirm-signup-local.html`; separate local manual lane, not the HTTPS-only CLI signup lane |
| Future production-use configuration, after environment/security approval  | `https://ghumnenp.vercel.app` | `https://ghumnenp.vercel.app/auth/confirm` only                                     | `templates/confirm-signup.html`; no localhost/preview wildcard                                        |

These are alternative reviewed settings, not instructions to switch environments now. Keep exact paths, no globstar, guessed preview hosts or `/auth/callback` that does not exist. The development template points only to localhost; the deployed template points only to the verified canonical HTTPS host. To test a different environment, review the matching complete packet first; do not silently mix templates/destinations. Local confirmation requires the email browser on the same trusted computer and this app exclusively owning port3000. Production localhost requests are rejected even when a local production build is used for offline browser tests.

The Site URL controls other Auth default returns too; adding an allowlist alone is not a complete production configuration. The canonical website still uses a development database target. No paid plan, new project or environment promotion is authorized. [Supabase redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls).

## Exact signup email template requirement

For the deployed HTTPS lane, the **Confirm signup** email action must use this link (the full branded candidate is [confirm-signup.html](templates/confirm-signup.html)):

```html
<a
  href="https://ghumnenp.vercel.app/auth/confirm#token_hash={{ .TokenHash }}&amp;type=email"
  >Continue to confirmation</a
>
```

For a separately approved local manual lane, use [confirm-signup-local.html](templates/confirm-signup-local.html):

```html
<a
  href="http://localhost:3000/auth/confirm#token_hash={{ .TokenHash }}&amp;type=email"
  >Continue to confirmation</a
>
```

Do not use the default ConfirmationURL (which verifies before returning), `?token_hash=...`, access/refresh-token fragments, an email parameter or an untrusted RedirectTo substitution. The fixed destination is deliberate. Only the one-time TokenHash placeholder is inserted. The screen submits that hash to the server, which uses the documented verifyOtp API; moving it through a browser fragment and explicit POST is a privacy/prefetch hardening adaptation of the documented SSR token-hash pattern. [Supabase SSR example](https://supabase.com/nextjs), [email variables/prefetch behavior](https://supabase.com/docs/guides/auth/auth-email-templates).

Actual SMTP/template rendering, fragment preservation by the selected email client, link-scanner/click-tracking behavior and delivered-message confirmation remain **untested**. Verify nonsecret SMTP/recipient/inbox findings first; do not paste a sent link/code into chat or record it in HAR/traces/screenshots. Disable/redact any body/cookie analytics before real use through a separately reviewed deployment/configuration plan. No template was saved in Supabase by this task.

## Compatibility with the prepared Auth/API harness

After separate approval, the private run settings would use:

```json
{
  "confirmationRedirect": "https://ghumnenp.vercel.app/auth/confirm",
  "confirmationRedirectApproved": true
}
```

This is an example of future approved values, **not** the supplied settings file or an approval now. The harness's HTTPS guard remains unchanged, settings approval stays null, and all stage approvals stay held. The public signup already supplies the explicit redirect_to; the deployed email template pins the matching destination. Native signup does not initiate PKCE and shares no browser verifier cookie, so a code-only exchangeCodeForSession endpoint would be the wrong integration.

Manual T1 confirmation now includes a **hosted verification POST and a browser Auth session**, not merely opening an email. That write/session must be included in the future signup/confirmation approval. Use an isolated browser context; after confirmation, do not navigate/prefetch/keep other app tabs active during the quiet test window. Close that context before independent snapshots and subsequent harness stages. Native T1 global signout later revokes its browser refresh sessions too. Cleanup snapshots must account for browser sessions by owned user_id as well as captured native session IDs; no token is copied from the browser into the harness. No Auth session or fixture was created in this local task.

## Tests and limits

Actual local results: **314 unit tests/17files**, strict TypeScript, full-repository zero-warning lint, production build and offline SQL/PLpgSQL parsing passed. **34 production-browser checks passed**:8 Auth,7 existing feedback/marketplace and19 homepage. Desktop/mobile confirmation accessibility and overflow checks passed; screenshots are in ignored `test-results/auth-browser/screenshots/`. No hosted request/write was needed for these checks. The separate CLI harness still reports offline-only/zero hosted requests and unchanged bundle hash `bf299df2a45e0c1382b1bc4069d5e837198c5a33113606fd5b218d8d5d7dd00d`. Original001/ledger/fixture-only SQL hashes were rechecked unchanged.

Unit tests cover real SSR adapter behavior with fully mocked HTTP, cookie creation/deletion/failure staging, prior-session isolation, project/key pinning, Origin/CSRF/body/method/type checks, redacted errors, single-attempt network failure and redirect/fragment attacks. Browser tests use inert values and intercept successful verification responses in the browser; actual local server requests exercise only rejection/scrubbing paths. They cannot certify live Supabase verification or email delivery. Existing discovery/marketplace/browser behavior is checked separately. See PROGRESS for actual final counts and screenshot artifacts.

Initial browser checks exposed a caption contrast failure and Next's absolute-redirect requirement; both were fixed and the browser checks rerun. No suppression of accessibility/security assertions. No hosted Auth/API case, RLS write, pgTAP, cleanup or restore ran. Original001/ledger/SQL fixture-suite sources remain unchanged.

## Deployment prerequisites and remaining approvals

1. Review this exact source, production build and email template; separately approve Vercel deployment of the reviewed revision. Validate only the correct Ghumne project/public key in deployment configuration without exposing values. No new private/service key or deployment occurred here.
2. Separately approve the exact Site URL/allowlist and Confirm signup template after the matching route is deployed. Keep email confirmation enabled. Recheck the current URL/template state and new deployed revision before assuming readiness; providing the domain was not dashboard-change authorization.
3. Verify SMTP Settings, authorized recipient and controlled unused inbox. CAPTCHA and leaked-password protection remain disabled; do not silently enable them. Public launch needs reviewed abuse/password policy controls; Supabase documents leaked-password protection as Pro-and-above, so this is a security/business decision without an automatic billing upgrade. [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha), [password security](https://supabase.com/docs/guides/auth/password-security), [mail limits](https://supabase.com/docs/guides/auth/auth-smtp).
4. Approve the [cleanup procedure/retained effects](CLEANUP_APPROVAL_PACKET.md) before any account creation; then separately approve fresh read-only guards, quiet window and exactly one public signup/email/manual-confirmation stage, including the new browser session. Server accounts, provisioning, API mutations and cleanup retain their own exact scope/hash approvals.
5. Actual deletion still requires resolved manifest identifiers and its own approval. Recovery is not restore-tested; migration002 and all later migrations remain held. No blanket data-loss acceptance, cleanup authority, production readiness or full security pass follows from local implementation.

**Decision: local application blocker implemented and validated locally; NO-GO for deployment or hosted writes until separate explicit approvals and remaining gates are satisfied.**
