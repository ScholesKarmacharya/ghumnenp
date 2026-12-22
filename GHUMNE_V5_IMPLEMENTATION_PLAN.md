# Ghumne V5 implementation plan

Date: 21 December 2026. Scope: five local-first lifestyle features in the
existing app at `http://localhost:3000`. No Journey Map/GPS, no backend
migrations, no payments, no commit/push/deploy.

## Baseline (Phase 0 findings)

- Routes: `/discover`, `/destinations`, `/packages`, `/passport` (+ collect/
  collection/districts/memories), `/challenge` (+ play/monthly/rewards),
  `/together` (+ create/[id]/workspace), `/account` (auth shell).
- Reusable stores (versioned localStorage via `useLocalRecords`):
  - Passport (`ghumne.passport.v1`): visits, wishlist, memories (max 100,
    zod `memorySchema`: district, destination, date, title, notes).
  - Challenge (`ghumne.challenge.v1`): daily attempts with points history.
  - Together (`ghumne.together.v1`): group drafts incl. `members: string[]`
    and simple estimate expenses (label + amountMinor only).
  - Discovery: `favoriteDestinations()` (`ghumne.favorite-destinations.v1`),
    device plans, recent searches.
- Destination catalog (`features/discovery/destinations.ts`): slug/query,
  province region, interests, attractions, seasons, free-text duration.
- District registry: 77 districts with province ids (`features/experiences/districts.ts`).
- Design tokens: ivory background, forest primary, scarlet/burgundy accents,
  Playfair Display + Plus Jakarta Sans (local fonts).

## Feature plan

1. **Surprise Me** (`/discover/surprise-me`) — prefs (departure, days,
   budget/person, travelers, interests, unexplored-only) → ranked editorial
   match from the destination catalog with reasons; session no-repeat;
   save-to-favorites, explore, view packages (real search href), reveal
   another. Budget is recorded as a preference only — destinations are not
   priced, so no price/travel-time claims are invented.
2. **Travel Journal** (`/passport/journal`) — timeline over existing
   Passport memories (store remains source of truth; journal never awards
   stamps). Own editor adds companions + compressed local photos kept in a
   bounded sidecar key. Search/filter, edit/delete via passport store,
   share-text preview, export (download own memories as text/JSON).
3. **Trip Split** (inside `/together/[id]/workspace`) — sidecar ledger keyed
   by group id (does not alter the strict GroupDraft schema): members from
   the draft, expenses with category/date/payers, equal/exact/percentage/
   custom-share splits in integer minor units with deterministic rounding,
   actual-balance settlements (greedy), manual settlement recording,
   optional compressed local receipt, CSV/text export. Labelled local demo.
4. **Travel Alerts** (`/account/notifications` + header bell) — notifications
   derived from real local events (journal memories/on-this-day, challenge
   availability, passport progress, upcoming Together trips, saved
   destinations) plus clearly-labelled development fixtures for
   backend-dependent kinds (price changes, package matches). Read/dismiss/
   filter, category + frequency + quiet-hours preferences persisted locally.
   No email/SMS/push.
5. **Ghumne Wrapped** (`/passport/wrapped`) — story viewer (portrait,
   progress bars, prev/next, keyboard/swipe) computed only from real local
   records: lifetime vs period stats separated, self-recorded labelled,
   unavailable stats omitted, empty states, 1080×1920 canvas export per
   slide with Ghumne branding.

## Data architecture

- Pure logic in `src/features/v5/` (surprise, split, journal, notifications,
  recap) — fully unit-tested without DOM.
- Versioned localStorage sidecars for split/journal-extras/notifications
  prefs; strict parse-and-drop validation like existing stores; bounded
  sizes; cross-tab `storage` sync where practical.
- No Supabase migrations, storage buckets or RLS in this release; typed
  integration contracts documented in
  `GHUMNE_V5_BACKEND_INTEGRATION_REQUIREMENTS.md`.

## QA plan

- Unit: split rounding/reconciliation, settlement algorithm, surprise
  matching/no-repeat, notification derivation/filtering, journal extras
  bounds, recap period stats.
- Browser: new `v5-features.spec.ts` (surprise flow, journal CRUD+persist,
  split add/settle, alerts read/filter, wrapped navigation) at 390px +
  desktop spot checks; axe on key pages; 200% text reflow spot check.
- Gates: lint, strict typecheck, full unit suite, production build,
  homepage/marketplace/foundation regression suites.
- Screenshots: desktop + mobile captures into `test-results/ghune-v5/`
  (new guarded directory; historical artifacts untouched).
