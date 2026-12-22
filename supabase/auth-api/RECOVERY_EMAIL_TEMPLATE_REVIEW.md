# Ghumne recovery email proposal — not activated

Prepared 2026-11-02 for **enyfguwoqhcprqeuhain** and canonical application origin **https://ghumnenp.vercel.app**. Turn 4H-A authorizes this local proposal only. No email, recovery request, token verification, password change, template installation, deployment or hosted setting change occurred.

## Reviewable artifact and exact contract

Candidate: [templates/reset-password.html](templates/reset-password.html). It uses existing Forest Green, Sand, Warm Ivory and Deep Charcoal branding, plain text and an explicit action. It has no remote media, scripts, tracking or recipient metadata. It must be reviewed for the Supabase **Reset password** email template, not Confirm signup.

The HTML action is:

```html
<a
  href="https://ghumnenp.vercel.app/reset-password#token_hash={{ .TokenHash }}&amp;type=recovery"
  >Continue to password reset</a
>
```

`{{ .TokenHash }}` is a template placeholder, not a sample or existing token. After HTML entity decoding, `parseRecoveryFragment` accepts exactly token_hash/type recovery, with no query or return parameter. The existing reset screen captures and scrubs the fragment, then verifies the token only on explicit password submission. An ordinary login cookie cannot authorize this operation. After an acknowledged password update, the user signs in; the reset operation installs no browser session.

Do not substitute `.ConfirmationURL`, `.RedirectTo`, `.Email`, a code-only callback, type email, query-carried credentials or access/refresh-token fragments. Do not add an invented link-expiry duration or delivery guarantee. Refresh after fragment removal cannot recover the token; no automatic resend/retry is implemented.

## Privacy and persistent effects

The fragment is not sent in the normal HTTP GET URL, but it initially exists in the browser and email. Extensions, email-security rewriting and click tracking may observe the complete link before application scrubbing. No-JavaScript clients cannot run that scrubber or submit the reset. This is risk reduction, not a promise that tokens never enter a URL.

The explicit POST necessarily contains the TokenHash and new password. App, platform and integration logging must not capture bodies, credentials, Authorization/Cookie/Set-Cookie values or token-bearing links. Do not use live tokens in chat, screenshots, HAR, traces or test artifacts. The candidate itself contains no real token or email address.

Sending mail, consuming a recovery link, creating the provider's temporary session, changing a password, Auth logs and possible configured notification emails are persistent effects. They require separate approval and cannot be made rollback-only by this template. A lost acknowledgement must stop without an automatic retry or deletion.

## Required configuration and approval gates

The existing hosted Site URL was last owner-confirmed as localhost, with no Additional Redirect URLs. No fresh hosted inspection was made here. For the proposed canonical HTTPS lane, separately review:

- Site URL: `https://ghumnenp.vercel.app`.
- Additional Redirect URL: exact `https://ghumnenp.vercel.app/reset-password`, alongside the separately reviewed `https://ghumnenp.vercel.app/auth/confirm`.
- A deployed, approved reset route reachable through the canonical domain without an unexpected deployment-protection challenge. Immutable/preview origins are not approved Auth POST origins.
- The actual password minimum and required character groups — **Unknown**. Do not copy mock values into hosted or reviewed runtime configuration.
- SMTP Settings/provider, actual recipient restrictions, rate limits and an owner-controlled authorized inbox — **pending**. Default email templates do not establish SMTP readiness.
- Email signup/confirmation restrictions, secure password-change/reauthentication requirements and security-notification settings. Last owner-confirmed Hooks None, CAPTCHA disabled and leaked-password protection disabled must not be treated as fresh checks.
- Mail-client fragment preservation, link scanning/click-tracking privacy and a separately approved finite test/email/cleanup scope.
- Server-only `GHUMNE_RECOVERY_CONFIGURATION` reviewed against those facts. Mock/missing/invalid mode cannot request mail or update passwords. Reviewed mail configuration with a null password policy may permit a separately approved mail request; reset remains held before verification.

The current request adapter pins the recovery redirect to canonical HTTPS even in local development. Adding a localhost allowlist entry alone does not make a complete local email lane. No localhost recovery template or arbitrary redirect setting is introduced by this batch.

The proposal can be validated locally using the existing fragment parser and inert placeholders. That establishes contract compatibility only. Actual rendering, delivery, signed sessions, OTP consumption, password changes and cleanup remain unverified. Template/settings activation and any hosted runtime operation need separate explicit approval. Deployment remains **NO-GO**.
