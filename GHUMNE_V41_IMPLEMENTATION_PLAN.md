# Ghumne V4.1 — Passport and Challenge

21 December 2026. Authorized local frontend work in the original GhumneAd application, localhost:3000. No hosted changes, commits or deployment.

## Baseline and protection

V4 integration is the baseline: 1,033 unit tests, 268 Production browser checks, 55 connected Auth mock tests, 15 localhost cases and passing strict types/lint/build. The current dirty tree is backed up with hashes under the unique task recorded in `build/ghumne-v41-current.json`. Existing snapshots, frozen/sealed releases, SQL, Auth authority, marketplace pricing and unrelated edits are protected. Installed Next.js 16 server/client, page and custom-server guidance is consulted. Source stays in the original project.

## Implementation sequence

1. Inspect existing models/components/local storage, logo, brand tokens and reviewed documentation. Establish fresh baseline checks and preserve artifacts.
2. Add a country/brand-independent SVG stamp renderer with a permanent, sourced 77-district registry. Use the original logo artwork with its proportions intact. Record belt classification policy and versioned colors; do not infer a district's belt from its tourist attractions.
3. Personalize Passport using optional private device-local profile fields. Preserve existing visit/memory records, edit/delete/share controls and unique counting. Add a collection album, detail context and self-recorded collection. Location verification remains unavailable.
4. Add development-only completed-trip/collection-code demonstrations, traveler/district entitlement and replay checks. Production has no fake booking, agency verification, working QR credential or camera/location request.
5. Replace active Challenge rules with three daily questions/five-second deadlines and ten monthly questions/ten-second deadlines. Use separate versioned storage so earlier records are not silently reinterpreted or deleted. Persist unique attempts and derive idempotent demonstration ledger entries.
6. Add configurable three-calendar-month seasons, highest-only mystery milestones, empty ranking-only leaderboard, earned/locked achievements and concise account summaries. All points remain nonredeemable demonstrations.
7. Build question validation/deduplication and deterministic no-repeat cycles. Publish only a source-reviewed local learning subset with exact counts and remaining targets. No production scoring authority or secret production answer bank is created.
8. Verify complete local journeys, timer/background/refresh/idempotency boundaries, privacy, all scoring/reward thresholds, eight widths, 200% text, keyboard, reduced motion and axe. Run full units, connected Auth mocks, public/marketplace regressions, strict TypeScript, lint, scoped formatting and Production build. Preserve failures and unique output directories.
9. Deliver the registry, implementation/content/reward/backend reviews, QA report, exact changed-file/hash manifest and current-status updates. Capture and visually inspect desktop/mobile evidence. Stop after local UAT readiness; deployment remains NO-GO.

## Evidence and scope decisions

- Nepal ecological belts use the district-level grouping in Nepal Rastra Bank's 2024 CPI technical note, Annex 2(A), cross-checked with NDRI's 2022 WHO-supported report Table 2 and the existing province directory. This is a collection taxonomy, not a claim that all land in a district has identical terrain. Kaski is Hill despite its high mountains; split Rukum districts are Hill and both split Nawalparasi districts are Terai.
- Profile DOB and photographs are optional, private to the device and excluded from default sharing. Local references are explicitly `LOCAL` references, never issued credentials.
- Real booking/completion/claims, GPS verification, authoritative questions/deadlines/GP/rankings/rewards and account sync are future backend contracts only. Test controls and synthetic trip/leaderboard scenarios are development-only.
- The 1,100-question target is an editorial backlog, not permission to fabricate reviewed content or citations. Exact approved subset and gaps are reported separately.
- Existing English/Nepali architecture and all four core experiences remain. No new UI framework or paid dependency is planned.
