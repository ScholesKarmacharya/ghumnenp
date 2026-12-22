# Ghumne V4.1 backend requirements and activation gates

Frontend contracts only. No database schema, migration, RLS, credentials, Auth security, SMTP or hosted settings are changed by V4.1. Migrations 002–009, live marketplace inventory and real Auth/API validation remain separately held.

## Passport

Bind a server-issued recreational passport to a verified current account; preserve explicit consent, private optional DOB/home/photo data, access/deletion rules and private media processing. A local `LOCAL-NP-…` reference must never become a trusted server identifier by copying client data. Country/admin-unit/brand/template/color/version registries need controlled publishing. Device migration/sync needs a reviewed reconciliation contract; current storage is shared-browser readable and can be lost.

Self-recorded visits remain distinguishable from location-checked and authorized agency completion. GPS alone is insufficient proof of a completed journey. Future temporary location collection needs purpose/retention/consent, reviewed destination boundaries, server validation and abuse controls; no background location collection is implemented.

## Agency completion → claim

Use existing future booking/agency/subscription/identity architecture; do not create a parallel schema. Public package matching must retain existing repository eligibility and RLS gates. A booking alone grants no stamp. Only an authorized agency operation may attest actually completed itinerary districts for a specific eligible traveler. Cancelled, incomplete, disputed or pending travel must be ineligible.

Future claim credential must be unpredictable, traveler/booking/district-bound, short-lived, server-validated, single-use or idempotent, auditable and revocable when appropriate. Concurrent issuance/claim must be transactional and tenant-isolated. Each traveler needs an independent entitlement; each multi-district claim is limited to completed destinations. Repeat visits add history without increasing unique district totals. Automatic collection is a future fallback only after securely verified completion.

Current development preview uses an explicitly illustrative, non-scannable QR and a `DEMO-…` manual code. Issuance, the manual demonstration claim form and scenario controls are development-only. Production cannot reveal them by creating a local passport or adding URL flags. There is no camera scan, real QR issuer, real agency, booking, secure credential or verified stamp. Current verified-stamp count is always zero. Local replay/identity checks are UX demonstrations, not security enforcement.

## Challenge

Server-controlled versioned question publishing, question-only response DTOs, account-specific attempt uniqueness, authoritative deadlines and Nepal period boundaries; server-held answers, post-attempt explanations and secure answer validation. Atomic derived scoring/immutable ledger, unique idempotency keys, abuse prevention, error/uncertain-outcome handling and an audit trail are required. Correct season attribution and late/abandoned attempts need explicit server policy.

Quarterly seasons must preserve historical events and lifetime earnings while settling the highest eligible reward level once. Account-private balances and own ranking require authorization. Public ranking contains only rank/GP/period with documented tie rules. No client flag or mutable GP total can authorize rewards.

## Commercial and content gates

1. Independently verify real Auth/JWT/HTTP/profile/RLS/session/email behavior under the existing controlled plans; preserve cleanup/backup/release gates.
2. Review storage retention/deletion/sync, photo privacy and recreational passport terms.
3. Complete the factual/language/media content pipeline; 90 source-reviewed English demo questions are not a complete 1,100-question production bank.
4. Approve agency completion, dispute/cancellation and claim/automatic-issuance policy.
5. Approve reward partners, inventory, eligibility, terms, highest-only policy, settlement and fulfillment before any prize promise or redemption.
6. Approve each hosted change separately. No deployment, live inventory, hosted user, email, database write or commercial activation follows from local UAT.

Deployment remains **NO-GO**. Continue local frontend acceptance independently of these hosted prerequisites.
