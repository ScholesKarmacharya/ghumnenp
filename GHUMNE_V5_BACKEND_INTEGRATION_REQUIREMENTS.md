# Ghumne V5 backend integration requirements

Everything in V5 currently runs on versioned browser-local storage behind
strict parsers. The typed contracts below are the integration targets when
hosted Supabase work is authorised. No migrations, buckets, RLS changes or
live sync were performed in this release.

## Surprise Me

- Editorial only today (destination catalog matching). Backend phase:
  none required for inspiration; verified package matching must reuse the
  existing public package search (`PublicPackageRepository`) — never
  invent prices or availability. Optional: persist preferences per account.

## Travel Journal

- Source of truth today: `ghumne.passport.v1` memories (zod
  `memorySchema`, max 100). Backend needs:
  - `travel_memories` table (id uuid, user_id, district_id, destination,
    visit_date, title, notes, companion_names[], created/updated).
  - Photo storage: private bucket `journal-media`, per-user prefixes,
    signed URLs, limits matching local bounds (≤3 photos/entry in UI,
    compressed JPEG server-side), RLS owner-only read/write.
  - Sync contract: client-generated UUIDs (already used), last-write-wins
    per record with `updated_at`, tombstones for deletes.
  - Rule to preserve: journal entries never award verified stamps;
    stamp collection stays behind the existing claim/verification flow.

## Trip Split

- Local sidecar today keyed by Together draft id. Backend needs:
  - `trip_split_groups` (group_id → together draft), `trip_members`,
    `expenses` (integer `amount_minor`, category enum, date),
    `expense_allocations` (member_id, amount_minor), `expense_payers`,
    `settlements` (from/to, amount_minor, date, note, idempotency key).
  - Server-side reconciliation identical to `features/v5/split.ts`
    (largest-remainder rounding; balances must sum to zero).
  - Receipts: private bucket with owner/group-member RLS; client uploads
    compressed derivatives only.
  - Sharing: private invitations + realtime sync are backend-dependent;
    membership must be enforced server-side (draft members are currently
    device-local aliases only).
  - No payment rails in scope (Fonepay/eSewa/Khalti/bank out of scope);
    settlements remain records, never money movement claims.

## Travel Alerts

- Client-derived today. Backend needs:
  - `notifications` table (user_id, kind enum, title, body, href,
    dedupe_key unique per user, source, created_at, read_at).
  - `notification_preferences` (per-kind enabled, frequency, quiet hours).
  - Server-generated events: package matches/price changes (from real
    catalog changes), Together activity, Challenge availability, Passport
    milestones; journal anniversaries can remain client-derived.
  - Delivery: in-app inbox first; email/push only via an authorised
    provider with consent records. Quiet hours and frequency_digest
    batching enforced server-side.
  - The bell badge counts unread, non-dismissed, preference-enabled kinds.

## Ghumne Wrapped

- Computed client-side from journal/passport/challenge records today.
- Backend: read models or SQL views aggregating the same records per
  account; export rendering can stay client-side (1080×1920 canvas).
  Privacy rule to preserve: exports contain only statistics the user
  selects; never journal notes/raw photos/precise locations by default.

## Cross-cutting

- Account isolation: every table RLS-scoped by `auth.uid()`; local
  device keys must never leak across accounts on shared devices
  (logout should offer clearing local V5 data).
- Versioned payloads (`version: 1`) already used locally mirror the
  future API DTOs in `src/features/v5/*`.
