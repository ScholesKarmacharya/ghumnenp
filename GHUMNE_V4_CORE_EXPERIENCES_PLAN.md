# Ghumne V4 — four connected experiences

20 December 2026. Local frontend batch. No hosted operations, Git writes or deployment.

## Baseline and isolation

V3 remains isolated and has not been merged into the older dirty root checkout. Its reviewed 159-entry manifest is pinned at SHA-256 `b07b9f908efefd5809a9e6322ca39f8eba47291ff9799230da51008bd55cf77d`. V4 continues that exact source in `test-results/ghumne-v4-4e7c1743-e247-43ab-b736-4813258f2a54/site`; evidence belongs to `build/ghumne-v4-4e7c1743-e247-43ab-b736-4813258f2a54`. The 359 copied inputs and 47 protected source paths are pinned in `baseline.json`. This is an editable local snapshot, not an official release candidate. The root runtime, V3 copy, frozen Auth release and sealed packets are preserved.

The existing Next 16.3.8 installed server/client and page guides were consulted. Existing pricing, eligibility, Auth transports/handlers/proxy and migrations are outside this batch. Prior V3 validation is historical evidence, not fresh V4 validation.

## Sequence and acceptance

1. Establish isolated offline dependencies and fresh baseline units/build. Preserve exact existing brand tokens, logo and typography.
2. Primary navigation: Discover, Passport, Challenge, Together. Supporting Saved trips, Account and For agencies. Retain Discover shortcuts and original planner menu-commit focus/history behavior. Mobile dock has the four experiences plus Account and keeps keyboard/safe-area handling.
3. Add compact four-experience homepage entries; retain hero and all existing Discover algorithms/routes. Create `/discover` as an editorial entry to the existing functionality.
4. Passport: sourced seven-province/77-district directory rather than unlicensed or inaccurate boundaries; self-recorded visits/wishlist, private local memories with nonuploaded photo preview, edit/remove, calculated achievements and explicit sharing.
5. Challenge: sourced reusable five-question sets, four options, ten-second deadline, idempotent Nepal-day local attempts, 5/4/≤3 scoring of 3/2/0 GP, zero-point untimed practice, explanations, local history/streak and future-only partner rewards. No Production fabricated rankings or real reward claims.
6. Together: local draft search/create/edit/review/details, clearly simulated join states, private local planning workspace, local shortlist/vote/expense/quotation drafts and safety/report/block drafts. No live publication, stranger matching, messaging, membership, inquiry or payment. First future live model: agency departures.
7. Account: compact permitted device-local summaries beside the existing independently protected account panel. Never infer authentication from local storage or cookie presence.
8. Verify complete journeys, eight widths (320/375/390/430/768/1024/1440/1920), 200% text, keyboard, axe, reduced motion, Auth/marketplace regressions and fixture exclusion. Capture and inspect fresh desktop/mobile major-screen screenshots. Record every failure, run exit and limitation.
9. Deliver UI/UX, QA and backend requirements reports, source change/hash manifest and architecture/design/progress updates. Stop before any deployment or hosted change.

## Evidence rules

All new output directories use fresh identifiers. Never broadly clean `test-results`, overwrite historical screenshots or use the root source as a fallback. Local state is bounded, validated, explicitly device-local and resettable; user content is never published automatically. Public fixture data stays behind the existing actual-development guard. No photo upload or unverified image asset is introduced. Missing historical artifacts remain documented as missing, not recovered.

## Current status

Frontend implementation and visual review are complete in the isolated snapshot. All four V4 journeys, 77-district data, local privacy/scoring boundaries and eight-width reflow passed. Fresh validation includes 891 unit tests, 55 connected local Auth cases and 70 repeated lifecycle cases. The broad Production browser run passed 265/266: an account browser-back case reported a React hydration warning despite passing its private-data checks; it did not recur in ten targeted repetitions. Development cold-navigation/cleanup diagnostics also retain failures. Exact results and remaining gates are in `GHUMNE_V4_QA_REPORT.md`.

Ready for local frontend review; integration/release sign-off remains on hold until those warnings are resolved or explicitly accepted after investigation. No broader Auth behavior was changed to conceal them. Hosted Auth/RLS/email, sync, inventory, groups and rewards remain unverified and disabled. Deployment remains **NO-GO**.
