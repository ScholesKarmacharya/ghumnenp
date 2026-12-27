# Ghumne V4 backend integration requirements

20 December 2026. Planning only. No SQL, policies, Auth configuration or hosted operations are part of V4.

## Existing foundation

Discover retains V3's canonical search, eligible four-package comparison, group pricing, availability qualification and hard-disabled public inventory repository. The traveler Auth handlers, server-side identity checks, profile ownership/column restrictions, operation-specific transports, cookies and logout uncertainty semantics remain protected. Hosted migration 001 and its earlier fixture evidence are historical; V4 does not revalidate them. Migrations 002–009, real signed-JWT/API/email/session tests and a restore test remain separate approval gates.

## Passport

- Authenticated self-owned records, validated district catalogue/version and ownership RLS must precede account synchronization. A local draft UUID or browser storage is never identity or authorization.
- Separate self-reported visits/memories from any future agency-confirmed travel evidence. A booking or inquiry alone cannot establish an actual visit. Define correction, withdrawal and duplicate-journey rules.
- Photos currently exist only as browser object-URL previews, are never uploaded and are not persisted. Future uploads require private Storage authorization, content/size validation, malware/media review, metadata/location stripping, retention and deletion rules. Do not expose private images through public buckets.
- Explicit, revocable, field-selected sharing requires its own approved privacy design. There is no publicly retrievable local memory URL today.
- District names/province groupings are sourced facts. Accurate licensed GIS boundaries, attribution and a nonvisual alternative must be reviewed before an embedded map is added.

## Challenge and Ghumne Points

- The server must choose Nepal-day question sets, withhold correct answers until appropriate, reserve attempts atomically and score authoritatively. Apply a unique user/day constraint and idempotent completion/ledger transaction, along with replay/race and abuse controls.
- Client clocks, answer arrays, local storage, Web Locks and UI buttons are not anti-cheat, financial, or reward-eligibility boundaries. Resetting browser data can reset this local demonstration.
- Define attempt expiry, offline/resume behavior, daylight/date rollover, abandonment, accessibility accommodations, question versions/corrections, answer disputes and server retention. V4 retains at most 366 local attempt entries; its displayed GP is derived from retained records, not a transferable account balance.
- Validate content with Nepal subject-matter/native-language reviewers. Existing fifteen questions have factual source links and one existing licensed Phewa photograph; no permit, current travel-safety or legal advice is inferred.
- Partner vouchers, hotel/experience discounts and merchandise require confirmed agreements, inventory, terms and eligibility. No real redemption, transfers, purchases or cash value exists. The prototype supplies no approved GP threshold for partner rewards.
- Leaderboards require consented display identities, server aggregates, anti-abuse and privacy controls. Production shows no fabricated competitors. Development layout samples are excluded by the existing actual-development build guard.

## Together

- **First future live offering should be agency-organized departures.** Activation depends on agency approval/subscription, moderated eligible packages, explicit departures/capacity/pricing/freshness and inquiry ownership policies; never bypass existing eligibility.
- Live community companion matching remains unavailable. Adult-only intent needs age/identity policy, moderation staffing, community rules, reporting/blocking enforcement, abuse handling and a privacy/threat review before strangers are connected.
- Membership must be request-based and authorized server-side, with transactionally consistent capacity, idempotent state changes and privacy for member identities/contact details. A simulated accepted status or local planning alias is not a membership.
- Private drafts/workspaces need owner/member RLS, permission-aware editing, optimistic concurrency, audit trails and revocation. Current device-local draft URLs cannot retrieve another user's records and are deliberately not published.
- A local shortlist is an unverified saved reference, never current package eligibility. Recheck visibility and pricing on all public reads. Future group votes require authorized unique member votes and privacy-aware counts.
- Rough expense splits are local estimates. They neither alter verified package-pricing calculations nor request/collect payments. No messaging or payment endpoint is provided.
- The quotation interface prepares a private draft only. Real sending needs approved inquiry tables, privacy/RLS, rate limits, consent, delivery/uncertainty handling and cleanup. Report/block reminders are not submitted reports or enforced blocks.

## Account overview and integration ports

The account summary reads permitted local records separately from the protected account panel. It never infers identity from cookies or storage and never synchronizes records merely because login succeeds. `features/experiences/contracts.ts` defines frontend result/model ports only; no alternate database schema or network implementation is introduced.

Before implementing persistence, reconcile with the existing nine-migration schema and prepare incremental reviewed changes only where that schema genuinely lacks Passport/Challenge/Together support. This document is not authorization to design/apply SQL or bypass RLS.

## Separate approvals required

1. Local V4 source integration/commit review; no push or deployment is implied by local passing tests.
2. Any revised immutable release preparation, followed by separate remote/deployment authorization and an actual recovery target.
3. Hosted read-only readiness inspection, then separately scoped Auth configuration and controlled real Auth/API/RLS/email/session testing with cleanup approval.
4. Each pending migration and its tests/fixtures/ledger writes under its existing safety workflow.
5. New persistence/privacy/moderation/reward policies and implementation before any live V4 feature, membership, inquiry delivery or reward activation.

Deployment remains **NO-GO**. Local UI, mocks and historical metadata do not establish hosted security or operational readiness.
