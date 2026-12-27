# Ghumne V2 marketplace foundation

Updated: 2026-11-02. This is frontend/domain preparation, not live marketplace activation.

## Turn 3C — detail navigation and comparison

Extended the existing marketplace provider and bounded tab-memory handoff rather than adding a global store or persistent browser storage. Search, detail and comparison links now share the same synchronous navigation guard. The development detail reader resolves the current package and saved selections through the existing comparison eligibility service and one request-local candidate snapshot. No backend contract, pricing calculation, migration or public repository was changed.

### Before and after

| Area | Before | Turn 3C |
| --- | --- | --- |
| Search → detail → return | Unsaved budget/interests disappeared and mobile filters closed | Unsubmitted fields, validation feedback and disclosure return with the matching applied search. They are never silently applied. |
| Detail comparison | Selection was available only on results/comparison pages | Eligible development details have Add/Remove from Compare, a public shortlist with individual removal, count, canonical comparison link and four-slot feedback. |
| Eligibility | Detail projection and selection resolution used separate paths | Both use the existing effective-policy/group/date comparison projection. Missing, unpublished and ineligible IDs do not occupy valid slots. |
| Navigation races | Ordinary detail links bypassed the marketplace pending guard | Result titles/CTAs, comparison detail links, related cards, detail return/edit links and selection controls share one guarded transition. Heading/control focus and live announcements are retained. |
| Public inventory | Disabled | Still disabled; public details and comparison remain honestly unavailable. |

### Draft-state lifecycle

- Drafts are scoped to the current tab's JavaScript lifetime and public/development marketplace, with at most two in-memory entries. No draft is written to URLs, cookies, local/session storage, history state, logs or a server. Only canonical applied preferences and comparison IDs are shareable.
- Opening a detail or comparison page through a normal marketplace link snapshots the search form, errors and mobile disclosure. Auxiliary pages do not replace that snapshot with their applied defaults. Returning through Back to your search, Edit dates/group size or browser history restores it only if the applied-filter key matches.
- Comparison additions/removals, pagination and navigation among eligible details preserve the draft. Changes to applied destination, group, dates, departure, budget, interests, sort or other canonical filters invalidate the old snapshot. Applying/resetting filters explicitly clears it; browser Back to an older applied search cannot resurrect that discarded draft. A disclosure already open on a mounted search page can remain open when its applied filters change; its fields reset to the newly applied state.
- Refresh, a fresh direct link/new tab, leaving the marketplace scope, full-page navigation or closing the tab discards the handoff. A fresh link starts from applied URL values with mobile filters closed. Modified-click/new-tab navigation remains native and transfers applied state only. A canceled outbound navigation can conservatively discard a cached handoff.
- This is a temporary convenience, not draft persistence across reloads or devices. Existing validation remains authoritative on Apply, including strict destination/date and NPR minor-unit rules. Invalid drafts are not applied merely because they were retained.

### Exact Turn 3C changed paths (18)

1. `src/components/packages/marketplace-navigation.tsx` — detail navigation, draft lifecycle, shared race guard and focus.
2. `src/components/packages/comparison-draft.ts` — invalidate snapshots for a changed applied search.
3. `src/components/packages/marketplace-paths.ts` (new) — recognize only the current search/comparison/detail scope.
4. `src/components/packages/detail-view.ts` (new) — frontend read adapter using existing eligibility/public projections and a single snapshot.
5. `src/app/(development)/ui-preview/marketplace/[[...path]]/page.tsx` — guarded development detail/selection projection; Production guard remains before fixture import.
6. `src/components/packages/package-detail.tsx` — provider, heading focus target, detail controls and canonical return/related links.
7. `src/components/packages/detail-price-panel.tsx` — guarded return-to-search link; price/availability presentation unchanged.
8. `src/components/packages/package-card.tsx` — guarded title and detail CTA.
9. `src/components/packages/comparison-controls.tsx` — reusable detail Add/Remove, limit feedback and shortlist.
10. `src/components/packages/comparison-matrix.tsx` — guarded detail links.
11. `src/components/packages/comparison-page.tsx` — guarded single-selection detail link.
12. `src/tests/unit/detail-navigation.test.ts` (new) — projection, isolation, eligibility, path and stale-draft coverage.
13. `src/tests/e2e/marketplace-detail-navigation.spec.ts` (new) — full navigation/selection/draft lifecycle and responsive accessibility.
14. `src/tests/e2e/marketplace-detail.spec.ts` — replace the historical bug observation with assertions for retained drafts/disclosure.
15. `src/tests/e2e/marketplace-detail-production.spec.ts` — selection query cannot enable public detail controls or fixtures.
16. `playwright.config.ts` — register the new isolated development suite.
17. `MARKETPLACE_IMPLEMENTATION_REVIEW.md` — this report.
18. `PROGRESS.md` — current status.

### Validation and evidence

Local unit suite: **462 tests /22 files passed** (31 new). Strict TypeScript, zero-warning lint, production build and formatting of all **16 changed code/test/config files** passed. The final full regression passed **67 isolated development marketplace +16 local Production browser checks** (**83 distinct cases**). The corrected focused **11/11** run repeats cases in the full total. No case was skipped or marked expected failure. Windows test-server teardown required stopping only each run's identified test servers after every test body finished, allowing the runners to return their actual successful exit codes.

All **112 protected file hashes** match the Turn 3C starting baseline. The isolated Auth release remains clean at **`ad0eaced8b15e5edeb2ab175b98b283f93252da5`**. Generated `next-env.d.ts` was restored byte-for-byte; unrelated pre-existing working-tree changes were preserved. Production browser checks confirm supplied IDs/scenarios cannot expose detail comparison controls or synthetic listings, and development detail routes return 404. A supplemental scan found none of three distinctive synthetic inventory markers in `.next/static`; this is supporting evidence, not a general secret/security scan. Final local receipts, exact changed-file hashes and integrity results are in ignored `test-results/marketplace-turn3c/validation-summary.json` and adjacent logs.

The new browser checks cover unsent budget/interests, disclosure, applied/draft separation, direct/new-tab and refresh behavior, invalidation on Apply/exit, browser history, selection order/limit/omissions, overlapping transitions and keyboard focus/announcements. At **320/375/768/1440px**, they check normal/200% text, 44px controls, page overflow and automated WCAG axe results. Screenshots are in ignored `test-results/marketplace-turn3c/detail-comparison-{320,375,768,1440}.png` and corresponding `-viewport.png` captures. Initial test synchronization failures and corrected-run receipts are retained; assertions now await completed UI transitions rather than immediately reading a stale URL. No assertion was skipped or marked expected failure.

### Remaining limitations and boundaries

- Inventory, comparison and inquiry submission remain unavailable in Production. Synthetic offers are restricted to the isolated development preview; no real offer, agency verification, availability or commercial claim was introduced.
- Eligibility is checked using the existing repository policy and comparison rules, not a new policy. These tests do not validate hosted package RLS, real Auth/API behavior, reservations or inventory freshness.
- The existing gallery's licensed illustration and stress scenarios remain unchanged. Earlier development LCP/workspace/colour-environment warnings are not performance or security validation failures and are not a claim of zero console warnings.
- The prior homepage touch-focus intermittency remains outside this task; the full homepage suite is not rerun. No homepage/Auth release, backend/migration/contract, dependency, hosted setting, account/email/cleanup, push or deployment change is authorized here. Turn 4 has not begun; deployment remains NO-GO.

## Turn 3B — professional package detail presentation

Refined the existing detail presentation using Ghumne's unchanged Forest Green, Sand, Terracotta, Warm Ivory and Deep Charcoal tokens and Jakarta/Playfair typography. No commercial data, eligibility, pricing arithmetic, repository, query contract or marketplace navigation architecture was changed. Public details remain honestly unavailable; the populated view and gallery scenarios are development-only.

### Before and after

| Area | Turn 3A presentation | Turn 3B presentation |
| --- | --- | --- |
| Header | Route/title with combined agency/duration/departure text and a stacked preferences paragraph | Stronger route/title hierarchy, explicit agency line, duration/departure metadata and a separate responsive trip-preferences panel. Requested dates remain preferences, never confirmed departures. No verification badge or unsupported claim. |
| Gallery | Every image rendered in a simple grid, with a tall full-width single photo | Bounded main viewer: 16:10 on narrow mobile, 2:1 on tablet and 5:2 on desktop. Native 56/64px thumbnail buttons select existing photo records, expose pressed state and retain keyboard focus. Counter announces the selected photo; current alt text and credit remain attached to that record. No autoplay, modal, new photography or animation. |
| Reliability | Turn 3A missing/failed photo fallback and conditional blur | Same shared `PackagePhoto` recovery, with an opt-in wide frame whose ratio spacer expands for enlarged fallback text. Thumbnail failures retain numbered selection controls. Other card/comparison consumers keep their default framing. |
| Group pricing | On mobile, the panel followed the entire itinerary and conditions | Actual DOM order is overview → pricing/availability → itinerary. On desktop the panel occupies the right column alongside the overview. Indicative whole-group charges, actual basis/fees, optional/unpriced-cost qualifications and agency-reported availability remain explicit. No actionable booking/inquiry control; the existing edit-search link remains functional. |
| Itinerary | Larger separated day cards | More compact day cards with a restrained Terracotta edge and clearer section separation. All day numbers, titles and notes remain present; multiline/long content wraps. |
| Inclusions/conditions | Plain paired lists and paragraphs | Responsive bordered inclusion/exclusion sections, honest missing-data messages and a distinct conditions section. Fee disclosure retains native keyboard-operable details/summary. |
| Related journeys | Up to three text links | Auto-fitting cards show supported duration, title, agency and route only. Existing canonical URLs, public projections, ordering, maximum three results and self-only omission are preserved. |

### Exact Turn 3B changed paths (10)

- `src/components/packages/package-detail.tsx` — header, semantic overview/itinerary layout, mobile/desktop order and related cards.
- `src/components/packages/package-photo.tsx` — opt-in responsive wide frame; existing fallback behavior retained.
- `src/components/packages/detail-gallery.tsx` (new) — photo selection, associated alt/credits, status and thumbnail recovery.
- `src/components/packages/detail-price-panel.tsx` (new) — reusable server-rendered pricing/availability/disclosure panel, using unchanged quote fields.
- `src/components/dev/marketplace-fixtures.ts` — isolated multi-photo selection scenario using repeated existing licensed imagery.
- `src/tests/e2e/marketplace-detail-design.spec.ts` (new) — seven visual/behavior regression cases.
- `src/tests/e2e/marketplace-detail-production.spec.ts` — includes the new gallery scenario in Production exclusion checks.
- `playwright.config.ts` — registers the focused design suite in the existing isolated marketplace mode.
- `MARKETPLACE_IMPLEMENTATION_REVIEW.md` — this implementation report.
- `PROGRESS.md` — current status and boundaries.

### Validation

The full **431 unit tests /21 files**, strict TypeScript, zero-warning lint, production build and formatting of all eight changed code/test/config files passed. The focused run passed all **19 detail browser cases** (12 retained reliability cases plus seven new design cases); the final full run passed **56 development marketplace +16 local Production checks** (**72 distinct browser cases**), including gallery-scenario exclusion. The focused run repeats cases included in the full run and is not added to that total. No test was skipped, marked expected-failure or weakened. Windows web-server teardown required stopping only this run's identified test servers after every test body had completed, allowing the runners to return their actual successful exit codes.

All **112 protected file hashes** and **four additional marketplace navigation/query/draft/control hashes** match their starting baselines. The isolated Auth-only release remains clean and unchanged at **`ad0eaced8b15e5edeb2ab175b98b283f93252da5`**. Generated `next-env.d.ts` was restored byte-for-byte after checks. Other pre-existing working-tree changes were preserved. Local console receipts, exact changed-file hashes and integrity results are in ignored `test-results/marketplace-turn3b/validation-summary.json` and the adjacent logs. These results validate local frontend behavior, not hosted Auth/RLS/API security or actual agency inventory.

The new cases verify gallery selection/pressed state/focus/44px minimum controls, failed main/thumbnail images and factual credits, related-card canonical links and absence of booking/inquiry mutations. At **320/375/768/1440px** and normal/**200% root text**, they check mobile pricing before the itinerary in both DOM and visual order, desktop alignment with overview, gallery proportions, page reflow, internal fallback text containment and automated WCAG axe results. The retained Turn 3A suite continues to exercise long/missing content, fee/unknown-budget qualifications, strict/extended eligibility policy, unpublished/ineligible packages and applied URL/history preservation.

Updated full-page/viewport screenshots are in ignored `test-results/marketplace-turn3b/detail-{320,375,768,1440}.png` and corresponding `-viewport.png` files. Separate `detail-gallery-*` captures show the explicitly synthetic three-entry gallery case. Earlier Turn 3A screenshots/source are preserved under `test-results/marketplace-turn3b/before`. These are local development views, not live agency listings or hosted security evidence.

### Limitations and unchanged boundaries

- The gallery stress scenario deliberately repeats one existing licensed Langtang illustration three times. It tests selection, not three genuine views of an agency package. Accurate illustrative alt text and attribution remain visible. No new image asset or licensing claim was introduced.
- Development runs emitted an LCP loading advisory against that repeated image source. The main viewer explicitly loads eagerly; thumbnails use Next.js's lazy default. This is not a Core Web Vitals benchmark or a claim of zero console warnings. Production inventory/photo integration remains disabled.
- At the historical Turn 3B checkpoint, the search → detail → back draft/disclosure issue remained deferred and navigation was unchanged. Turn 3C above now resolves it.
- Real inventory, inquiries, hosted package security and real Auth/API tests remain pending. The prior homepage touch-focus intermittency is unchanged; its full browser suite was not rerun.
- No Supabase/database/migration, homepage/Auth release, dependency, deployment, push, hosted operation, settings or billing change. Turn 3C had not begun at that historical checkpoint; deployment remains NO-GO.

## Turn 3A — package detail reliability and trip context

Implemented only the approved reliability batch. The existing section order, gallery proportions, fonts, palette and desktop/sidebar composition remain intact. The public detail route still returns its honest unavailable state; populated details remain development-only. No pricing algorithm, backend contract, live repository, inquiry transport, homepage or Auth release was changed.

### Before and after

| Area | Before | After |
| --- | --- | --- |
| Images | Empty media removed the image region; image failures had no recovery; blur was unconditional | Reuses `PackagePhoto` with an opt-in detail variant, missing/failed-image fallback, conditional blur and unchanged factual alt text/credits. The ratio spacer and constrained grid let fallback text grow at enlarged text sizes without clipping. Existing card/comparison defaults are preserved. |
| Content | Empty destination/description/provider values could leave blanks; whitespace-only list entries rendered | Explicit missing-content messages, trimmed nonblank inclusions/exclusions, readable departure names and wrapping for long descriptions/titles/terms. Full descriptions and paragraph breaks are retained; no content is invented. |
| Related journeys | Render decision happened before removing the current package | Excludes the current package before the section decision and three-result limit. Existing eligible ordering is retained; self-only results show no heading. |
| Trip context | Raw departure identifiers, no visible requested-date summary | Readable departure labels, traveler count and valid requested departure/return dates with semantic `time` elements. Dates are explicitly preferences, not confirmed departures or a reservation. No end date is inferred. |
| Pricing | Ambiguous “Request Quote” text and terse basis explanation | “Group price not available” for incomplete quotes, explicit whole-group total and per-person/fixed-group basis, optional-cost qualification and existing unknown-budget warning. Existing arithmetic, fee records and availability labels are unchanged; no unsupported subtotals are added. |
| Preview eligibility | Detail projection fell back to the provisional 30-day policy | Passes the repository's effective policy and rejects incomplete candidate sources. Strict/extended policy, draft/paused/archived, inactive agency, expired subscription and unapproved revision cases are exercised locally. |
| Navigation | Applied query links existed but lacked detail-specific regression coverage | Canonical destination/departure/group/dates/season/interests/type/budget/duration/sort/comparison state is tested through search → detail → back and browser history. No state architecture change. |

### Exact Turn 3A changed paths (11)

- `src/components/packages/package-detail.tsx` — reliability, existing quote qualifications and requested trip context.
- `src/components/packages/package-photo.tsx` — opt-in detail framing and accessible missing/failed-image recovery; default card behavior retained.
- `src/components/packages/detail-presentation.ts` (new) — presentation-only missing-content, alternatives and date-label helpers.
- `src/app/(development)/ui-preview/marketplace/[[...path]]/page.tsx` — effective repository policy and complete-source guard for detail projection.
- `src/components/dev/marketplace-fixtures.ts` — explicitly synthetic development-only stress and eligibility scenarios.
- `src/tests/unit/package-detail.test.ts` (new) — 12 presentation/date/canonical-link cases.
- `src/tests/e2e/marketplace-detail.spec.ts` (new) — 12 detail/browser cases, including the separate draft observation.
- `src/tests/e2e/marketplace-detail-production.spec.ts` (new) — Production fixture exclusion and neutral public detail behavior.
- `playwright.config.ts` — registers the two new suites in their existing isolated development/Production modes.
- `MARKETPLACE_IMPLEMENTATION_REVIEW.md` — implementation, evidence and limitations.
- `PROGRESS.md` — current completion checkpoint.

### Validation and evidence

Complete post-refinement regression runs passed **49 isolated development marketplace checks** and **16 local Production checks** (**65 distinct browser cases**), including all 12 new detail cases. On resume, the full unit suite passed again: **431 tests /21 files**; strict TypeScript, zero-warning lint, production build and formatting for all nine changed code/test/config files passed. All **12 focused detail browser cases** and **16 local Production cases** passed again after the final grid refinement; repetitions are not additional distinct cases. Commands: `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`, `node scripts/test-feedback.mjs --marketplace`, focused `node scripts/test-feedback.mjs --marketplace marketplace-detail.spec.ts`, and `node scripts/test-feedback.mjs --production`. Full/focused console receipts are in ignored `test-results/marketplace-turn3a/*-verified.txt` and `*-resume.txt`.

All **112 protected baseline file hashes** match, covering homepage source/tests/tokens, Auth, repository/contracts, pricing/availability/search service and Supabase/migrations. The isolated Auth-only release worktree is clean at **`ad0eaced8b15e5edeb2ab175b98b283f93252da5`**. Next-generated `next-env.d.ts` was restored byte-for-byte to its protected baseline after checks. Exact Turn 3A file hashes and integrity receipts are recorded in ignored `test-results/marketplace-turn3a/validation-summary.json`. Other pre-existing uncommitted changes were preserved.

The detail tests exercise missing/failed images and credits, nonblur images, empty/long content, trimmed lists, self-only alternatives, three-result cap, group price/basis/unknown-cost qualifications, requested dates, policy propagation, ineligible packages, canonical links/history and native keyboard disclosure/focus. At **320/375/768/1440px**, normal and **200% root text** checks verify page reflow and both fallback text lines' horizontal/vertical containment; automated WCAG axe checks cover long/missing-content views. These local checks do not establish hosted RLS/Auth/API or real commercial-data correctness.

Initial new checks found fallback clipping and two overly broad/incorrect test selectors (footer disclosure and checkbox capitalization). They were corrected without weakening the checks; explicit internal frame containment was added after visual inspection found an oversized grid track. Initial failure artifacts and later successful receipts are retained under ignored `test-results/marketplace-turn3a`. Windows test-server teardown stalled after test bodies completed and across the session pause; only this run's identified test servers were stopped so Playwright could finish. Reported elapsed durations include that pause/teardown and are not performance measurements. No test was skipped or marked expected-failure.

Reviewed screenshots: `test-results/marketplace-turn3a/detail-{320,375,768,1440}.png` (full page), corresponding `-viewport.png` images and `detail-missing-320-200.png`. They contain explicitly labeled synthetic development data and existing illustrative licensed photography, not real agency offers.

### Historical Turn 3A observation — resolved in Turn 3C above

Reproduction: on mobile search with applied `destination=mustang&travelers=4`, open filters, enter **90000** as an unsaved maximum budget, select **wildlife**, open the first package and use **Back to your search**. The applied URL remains correct, but maximum budget returns to empty, wildlife becomes unchecked and the filter disclosure closes. The observation is recorded in `test-results/marketplace-turn3a/detail-draft-investigation.json`. This confirms loss on that link-based round trip; it is not a claim that every history/cache path loses drafts. The existing comparison-specific bounded tab-memory handoff does not cover detail routes. Extending it requires separately approved Turn 3C work; no navigation/provider/draft architecture was modified here.

### Remaining boundaries

Live inventory/inquiries and hosted package/security verification remain disabled/pending. The mobile quote panel remains after the long itinerary; gallery/CTA layout redesign belongs to separately approved Turn 3B. No real users, emails, fixtures in Production, hosted operations, database/migration changes, deployment, push or settings changes. The existing homepage touch-focus intermittency remains unresolved and outside this batch; its full browser suite was not rerun or modified.

## Turn 2C — package comparison UX implemented locally

This scope improves selection and comparison only. It preserves Turn 2A/2B, the four-package cap, existing query/parser/pricing/eligibility contracts, palette and fonts. The public comparison route still explicitly renders **unavailable**, and the public repository is unchanged. No homepage source/test or Auth release payload was changed.

### Before and after

| Area               | Before                                                                                                       | Turn 2C                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shortlist          | URL IDs counted toward four slots, including IDs that no longer resolve; removal mainly through result cards | Resolved public selections only occupy valid slots. Search shows titles/providers, a count and individually labeled removal buttons. Unknown/inactive/unpublished/group/date-ineligible records are omitted without private labels. A notice explains omissions and offers explicit URL cleanup; the next selection action also uses only resolved IDs.                                                                                       |
| Data resolution    | Search and comparison were separate view reads                                                               | A small request-local frontend adapter shares one candidate promise and one timestamp across existing search/comparison services. It changes no repository interface, backend/schema/RPC or eligibility rule and enables no live query. Incomplete/unavailable/error/invalid sources fail closed. General destination/budget/style filters stay saved while the existing comparison resolver checks public eligibility, group size and dates. |
| Navigation         | Search drafts survived selection changes but were lost when visiting comparison                              | The existing shared transition/lock now coordinates both views, removal, clear and return navigation. Canonical URLs retain valid filters, group/date/season/sort/page. In-memory, tab-local draft handoff restores unsent inputs, validation feedback and mobile disclosure on return. It stores nothing in URLs, cookies or browser storage; reload discards drafts. Applied-filter changes/reset invalidate the handoff.                   |
| Comparison page    | Repeated section cards, no individual column removal                                                         | Semantic comparison table with column/row headers, public package photos/fallbacks, title/detail links, provider, route, duration, inclusions/exclusions, group total/basis/qualifications, departure city, availability text and cancellation terms. Missing values are explicit; incomplete quotes retain their reason. No rating or verification claim is inferred.                                                                        |
| Small screens      | Long stacked repetitions without a clear comparison structure                                                | Contained horizontal table scrolling with sticky field labels, readable viewport-sized package columns, mobile identity reminders and short visible field labels with full accessible names. The page itself has no horizontal overflow at 320px; arrow-key scrolling and swipe instructions are provided.                                                                                                                                    |
| Focus and feedback | Limited removal feedback                                                                                     | 44px removal targets, pending guards and announcements; removing a control focuses the next surviving removal control or the comparison heading. Clear affects selections only; zero/one eligible selection keeps a useful recovery path.                                                                                                                                                                                                     |
| Unavailable/error  | Generic unavailable paragraph                                                                                | Accurate unavailable introduction, preserved search link and contextual personal-brief fallback; invalid and error states disclose their reason without private internals. Production never renders fixture cards/table/quotes or counts requested IDs as verified eligible inventory.                                                                                                                                                        |

The selection projection passed to client controls contains only `id`, `title`, `agencyName`. Internal eligibility data and the unreviewed verification boolean are not serialized through this new control boundary. This is frontend correctness with synthetic data, **not hosted RLS/Auth/API security validation**.

### Exact Turn 2C changed paths (22)

| Path                                                                | Change                                                                                              |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/features/search/comparison.ts` (new)                           | Four-slot, ordered resolution/toggling and minimal public shortlist projection                      |
| `src/components/packages/marketplace-view.ts` (new)                 | Request-local frontend read adapter using existing services                                         |
| `src/components/packages/comparison-draft.ts` (new)                 | Bounded, in-memory return-to-search draft handoff                                                   |
| `src/components/packages/marketplace-navigation.tsx`                | Shared selection validation, navigation, focus, announcements and draft handoff                     |
| `src/components/packages/comparison-controls.tsx`                   | Count, summary, individual removal and omitted-selection cleanup                                    |
| `src/components/packages/comparison-matrix.tsx` (new)               | Accessible responsive comparison table and supported detail/price presentation                      |
| `src/components/packages/comparison-page.tsx`                       | Branded comparison, zero/one selection, invalid/error/unavailable and recovery views                |
| `src/components/packages/search-page.tsx`                           | Supplies resolved selections and renders the shortlist summary                                      |
| `src/components/packages/search-controls.tsx`                       | Uses provider-held disclosure state so it can survive a comparison visit                            |
| `src/components/packages/package-photo.tsx`                         | Optional compact fallback for comparison headers; existing card behavior remains default            |
| `src/app/(public)/packages/page.tsx`                                | Reads results and resolved selections through the frontend adapter; disabled repository unchanged   |
| `src/app/(development)/ui-preview/marketplace/[[...path]]/page.tsx` | Uses the same adapter in the existing development-only preview; handles comparison errors           |
| `src/components/dev/marketplace-fixtures.ts`                        | Explicit isolated boundary/missing-field stress scenarios; no Production activation                 |
| `src/tests/unit/marketplace-comparison.test.ts` (new)               | 29 selection, eligibility/snapshot, canonical preference and draft-handoff cases                    |
| `src/tests/e2e/marketplace-comparison.spec.ts` (new)                | 11 populated comparison, state/navigation, keyboard, responsive/accessibility and screenshot checks |
| `src/tests/e2e/marketplace-comparison-production.spec.ts` (new)     | Three fixture-exclusion, unavailable/responsive and invalid-query checks                            |
| `src/tests/e2e/marketplace.spec.ts`                                 | Existing comparison assertions now address semantic table rows                                      |
| `src/tests/e2e/marketplace-production.spec.ts`                      | Existing comparison status assertion scoped to its unavailable section                              |
| `playwright.config.ts`                                              | Includes isolated comparison and Production comparison suites                                       |
| `HOMEPAGE_CLOCK_INVESTIGATION.md` (new)                             | Separate read-only investigation, evidence, proposed out-of-scope fix and touch-focus finding       |
| `MARKETPLACE_IMPLEMENTATION_REVIEW.md`                              | This implementation record                                                                          |
| `PROGRESS.md`                                                       | Current checkpoint                                                                                  |

### Validation

- **419/419 unit tests, 20 files passed**, including 29 new cases. The first new unit run caught a test-helper call missing its required empty error map; corrected locally and rerun successfully.
- **37/37 isolated marketplace browser checks passed**, retaining all 26 Turn 2A/2B cases and adding 11 comparison cases. Initial new browser failures were corrected: targets must be present on the actual price-sorted page, and missing-value text is now structurally separate from mobile identity reminders. All 11 then passed in the full suite.
- **15/15 local Production browser checks passed**, including three new checks. Synthetic scenario parameters cannot activate Production inventory; preview comparison routes remain 404.
- Strict TypeScript, zero-warning lint, production build and changed-code formatting checks passed. After final mobile-label/unavailable-copy polish, **all 11 comparison checks and all three Production comparison checks passed again**, with refreshed screenshots. Results are recorded in ignored `test-results/marketplace-turn2c/validation-summary.json`; reruns are not counted as additional distinct tests.
- 320/375/768/1440px normal/200% text reflow, contained keyboard scrolling, 44px removal controls, focus/announcements and automated WCAG scans passed. Existing marketplace checks also cover 390/1024px. These are Windows Edge/Chromium checks, not exhaustive manual screen-reader, Safari or device validation.
- **Homepage: 24/25 in the final unchanged full suite.** The original clock test passed there and in three isolated repetitions. A separate touch-focus test failed in the full suite and one of three isolated repetitions (2/3 passed). Neither problem was hidden by changing homepage tests or source; see the separate investigation. Do not describe the full homepage suite as green.
- All **112 protected baseline files** are preserved byte-for-byte after restoring Next-generated `next-env.d.ts`. Auth worktree remains clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`. Exact changed-file SHA-256 values and final checks are in the ignored receipt.

### Screenshots and remaining limitations

Reviewed files under ignored `test-results/marketplace-turn2c`: `comparison-{320,375,768,1440}.png` (explicit synthetic development view), `comparison-{320,375,768}-last-column.png` (scrolled table), and `public-comparison-{320,375,768,1440}.png` (actual unavailable local Production build). The mobile table intentionally scrolls internally; applied preferences and selected IDs are shareable, while unsent drafts remain tab-local and disappear on reload. Existing illustrative photo resolution/attribution limitations remain.

No real inventory, provider verification, commercial quotes, availability or sponsorship entitlement has been validated. The public `PublicPackage` contract supplies availability text, not full departure schedules; the UI does not invent them. No booking, inquiry submission or persistent shortlist storage was added. Homepage selector hardening and the separate intermittent touch-focus issue require their own approved follow-up before changing protected homepage/navigation files.

No hosted request, Auth account/email/fixture, SQL/migration, cleanup, deployment, Git publication, Vercel/Supabase setting or Mount Kailash operation occurred. Deployment remains NO-GO; Turn 3 has not started.

## Turn 2B — professional marketplace presentation

Local visual refinement only. Existing Forest Green, Sand, Terracotta, Warm Ivory, Deep Charcoal, display/sans fonts and reusable UI remain. No homepage, Auth, backend contract, query parser, pricing arithmetic, ranking, repository, SQL or hosted configuration was changed. Live inventory remains unavailable in Production.

| Area          | Before                                                                                       | Turn 2B behavior                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Introduction  | Large introduction with an undifferentiated context sentence                                 | Compact editorial heading; grouped traveler, departure and date context; explicit season preference and truthful inventory messaging                                                                                                                                                                                                                                                                                                                      |
| Filters       | Long stack with few visual divisions                                                         | Trip, group budget, duration, date and interest groups; paired numeric inputs; wider tablet trip/date rows; reset explanation in a keyboard-accessible disclosure; existing sticky Apply/Reset and mobile disclosure retained                                                                                                                                                                                                                             |
| Results       | Heading and comparison text with no applied-filter controls                                  | Bordered toolbar with actual result count, page and selected sort context; 44px removable filter chips                                                                                                                                                                                                                                                                                                                                                    |
| Chip behavior | No individual removal                                                                        | Existing canonical serializer and shared navigation lock; remove only the selected filter, reset page to 1, retain group/sort/comparison and unrelated applied filters; removing dates also clears dependent date-based availability. Applied-filter changes restore their URL snapshot, as in Turn 2A; comparison/page changes still preserve drafts. Back/forward and result focus remain intact. Clear all filters retains its separate Turn 2A rules. |
| Cards         | Photo region absent when media missing; badge lost with it; boolean-based verification claim | Stable 16:10 media region, optimized image sizes and neutral missing/failed-image fallback; Sponsored stays visible in both cases. No verification badge is inferred from `agency.verified`. Clear provider/route/duration/inclusion hierarchy, three-line description preview, readable whole-group quote/basis and availability disclosure. Full descriptions remain on detail pages.                                                                   |
| Sponsorship   | Explanatory text implied relevance ordering for every sort                                   | Placements explicitly separated from the selected organic sort order; no ranking/entitlement logic changed                                                                                                                                                                                                                                                                                                                                                |
| Feedback      | Inconsistent whitespace and a three-column loading grid                                      | Consistent branded empty/unavailable panels; real route loading skeleton follows the compact header, desktop sidebar, two-column results and card media proportions; no artificial waits                                                                                                                                                                                                                                                                  |

### Exact Turn 2B changed files

| Path                                                     | Purpose                                                                                                                                                                                                    |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/search/applied-filters.ts` (new)           | Presentation labels and canonical filter-removal patches; no new backend contract or query parameter                                                                                                       |
| `src/components/packages/applied-filter-chips.tsx` (new) | Accessible removable filters using the existing guarded navigation provider                                                                                                                                |
| `src/components/packages/package-photo.tsx` (new)        | Small client image boundary, optimized Next Image, missing/error fallback and persistent sponsorship label                                                                                                 |
| `src/components/packages/search-skeleton.tsx` (new)      | Reusable marketplace-shaped loading layout                                                                                                                                                                 |
| `src/components/packages/search-page.tsx`                | Header, context, toolbar, chips, sponsorship copy and empty/unavailable presentation                                                                                                                       |
| `src/components/packages/search-controls.tsx`            | Filter grouping and compact responsive rows; state-management code retained                                                                                                                                |
| `src/components/packages/package-card.tsx`               | Card hierarchy, image boundary, quote/availability readability and removal of boolean-based trust claims                                                                                                   |
| `src/app/(public)/packages/loading.tsx`                  | Uses the reusable loading layout                                                                                                                                                                           |
| `src/components/dev/marketplace-fixtures.ts`             | Existing synthetic inventory gets an explicit `missing-images` stress scenario with `verified: true`, proving cards do not infer verification. Production remains guarded and public repository unchanged. |
| `src/tests/unit/marketplace-presentation.test.ts` (new)  | 21 canonical chip, dependency, preservation, invalid-input and boundary cases                                                                                                                              |
| `src/tests/e2e/marketplace-design.spec.ts` (new)         | Eight browser regressions: chip/history/keyboard, sort/page, navigation races, missing/failed media, sponsorship, trust claim suppression, responsive/accessibility and screenshots                        |
| `src/tests/e2e/marketplace-production.spec.ts`           | Public fixture-parameter denial and chip-to-planner context regression                                                                                                                                     |
| `playwright.config.ts`                                   | Includes the new isolated design suite                                                                                                                                                                     |
| `MARKETPLACE_IMPLEMENTATION_REVIEW.md`                   | This implementation record, exact scope and limitations                                                                                                                                                    |
| `PROGRESS.md`                                            | Current project checkpoint                                                                                                                                                                                 |

### Local validation and evidence

- **390/390 unit tests across 19 files passed**, including 21 new presentation cases.
- Strict TypeScript, zero-warning repository lint and optimized Production build passed. Final checks and unchanged-file evidence are recorded in ignored `test-results/marketplace-turn2b/validation-summary.json`.
- **26/26 isolated marketplace checks** (all 18 Turn 2A checks plus eight new checks) and **12/12 local Production checks** passed. After final sponsorship-copy/image-sizing polish, **all eight new design checks and all 12 Production checks passed again**. This is 38 distinct passing marketplace/public checks; reruns are not counted as new cases.
- Homepage source and tests are unchanged. **24/25 homepage checks passed on each of two standalone runs.** The unresolved failure is `homepage.spec.ts:413`, “repeated planning activation does not restart the panel highlight”: the test installs a simulated clock before navigation, then its strict `[data-finder-panel]` locator resolves to two streamed planner elements, one under `#S:0`. This prevents the highlight assertion from completing; it is not a confirmed Turn 2B application regression or a passing check. No homepage fix or test relaxation is included. Both traces are retained under `test-results/marketplace-turn2b/homepage-{initial,final}-failure/trace.zip`.
- Reflow checked at 320/375/768/1440px, with the inherited checks also covering 390/1024px. Normal/200% text, 44px primary/chip targets, keyboard interactions and automated desktop/tablet/mobile WCAG scans pass. These scans are not comprehensive manual screen-reader or cross-browser certification.
- Reviewed screenshots under ignored `test-results/marketplace-turn2b`: `marketplace-{320,375,768,1440}.png` (clearly labeled synthetic development inventory), `card-{width}.png`, `sponsored-no-photo.png`, `public-{width}-viewport.png` and `public-{width}-full.png` (honest unavailable Production-build UI, copied from the current local Production test capture).
- Baseline protects the prior 111 protected files plus the search service (**112 files**); final comparison shows zero changes. The isolated Auth release remains clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`. Next-generated `next-env.d.ts` is restored byte-for-byte after validation.

### Remaining limitations and boundaries

The populated design is exercised only with the existing, explicitly synthetic development fixtures and licensed illustrative photograph. It is not evidence of real offers, provider verification, entitlement, commercial prices or availability. Production tests confirm query parameters cannot activate these fixtures, and preview routes remain 404. Existing illustrative photo resolution limits remain; no new image, dependency or remote source was introduced. Loading follows the actual grid/media structure; exact content heights and real inventory loading performance cannot be established before authorized backend integration. No loading delay was simulated.

No Supabase request, hosted Auth test, signup, email, migration, cleanup, deployment, Git publication, hosted setting change or Mount Kailash access was performed. Deployment remains NO-GO. Turn 2C and Turn 3 had not started at that earlier checkpoint.

## Turn 2A — marketplace functional refinement complete locally

Scope is the existing `/packages` frontend and isolated validation. Homepage components, styles, planning contracts and tests remain unchanged. No repository activation, backend service/RPC contract, pricing arithmetic, authentication, migration, hosted data or production configuration was changed. Recorded hosted state remains 001 plus its ledger applied, 002–009 held; this turn made no hosted inspection or write. Historical checkpoints below retain their earlier dates and totals.

| Area                       | Before                                                                       | Turn 2A behavior                                                                                                                                                                                                                                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unsubmitted filters        | Comparison changes keyed/remounted the form and closed the mobile disclosure | Stable controlled drafts ignore comparison/page changes. Applied filter changes, including back/forward, restore that URL's filter snapshot. Valid initial destination/departure labels retain canonical normalization; invalid fields retain correctable values where native controls support them.                   |
| Overlapping navigation     | Filters/comparison used independent transitions                              | One shared transition and synchronous lock coordinate Apply, reset, comparison and pagination. Pending controls are disabled with an accessible wait announcement; no stale second action is queued or silently applied.                                                                                               |
| Clear all filters          | Sidebar and empty-state actions differed                                     | Both discard filter edits and clear destination, departure, budgets, durations, dates, interests, type, availability, sort, season and page. **Applied traveler count and comparison IDs stay.** The visible explanation is shared.                                                                                    |
| Clear comparison           | Separate from filter reset but difficult to distinguish                      | Removes only comparison IDs, preserving applied filters and unsubmitted filter edits. No account or database record is deleted.                                                                                                                                                                                        |
| Planner fallback           | Generic homepage anchor discarded context                                    | Uses only existing `q`, `travelers`, `hub`, `season` parameters. Supported hub/season names are resolved from the existing planner contracts. Unsupported departure cities are disclosed rather than renamed to a preset hub. Arbitrary budgets, date windows and durations are not misrepresented as planner presets. |
| Native interest submission | Repeated checkbox parameters were rejected                                   | Repeated and comma-separated interests are combined and deduplicated against the existing whitelist. Other scalar parameters, destination/date rules and exact NPR minor-unit conversions stay strict.                                                                                                                 |
| Validation                 | Generic page-level errors; limited field associations                        | A separate frontend error map accompanies the unchanged `PackageSearch` shape. Inputs expose `aria-invalid`/`aria-describedby`, linked error summaries and first-error focus. Blank/invalid groups cannot silently become a default submission.                                                                        |
| Mobile/keyboard            | Long form with bottom-only actions and disclosure resets                     | Apply/Reset are at the top, sticky on narrow screens; disclosure state persists, Escape/Hide restores trigger focus, Apply/pagination focuses results, and comparison restores focus after navigation. No modal or focus trap was introduced.                                                                          |
| Unavailable marketplace    | Enabled comparison link suggested a usable comparison flow                   | Explicit no-live-packages copy, useful contextual brief link, and unavailable comparison wording. Raw comparison IDs never prove accessible packages. Production still renders no synthetic inventory.                                                                                                                 |

### Changed files for Turn 2A

These are this turn's changes; other modified/untracked files in the existing checkout predate this task.

| Purpose                                                             | Exact paths                                                                                                                                              |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared navigation, draft lifecycle, reset, focus and announcements  | `src/components/packages/marketplace-navigation.tsx` (new)                                                                                               |
| Filter/compare/unavailable presentation                             | `src/components/packages/search-controls.tsx`, `src/components/packages/comparison-controls.tsx`, `src/components/packages/search-page.tsx`              |
| Strict query feedback and frontend-only draft/reset/handoff helpers | `src/features/search/query.ts`, `src/features/search/filter-form.ts` (new)                                                                               |
| Original query feedback passed through existing route components    | `src/app/(public)/packages/page.tsx`, `src/app/(development)/ui-preview/marketplace/[[...path]]/page.tsx`                                                |
| Regression tests                                                    | `src/tests/unit/marketplace-filters.test.ts` (new), `src/tests/e2e/marketplace-refinement.spec.ts` (new), `src/tests/e2e/marketplace-production.spec.ts` |
| Isolated local browser-test support                                 | `playwright.config.ts`, `scripts/test-feedback.mjs`, `scripts/prepare-marketplace-preview.mjs` (new)                                                     |
| Documentation                                                       | `MARKETPLACE_IMPLEMENTATION_REVIEW.md`, `PROGRESS.md`                                                                                                    |

The shared parser's public result shape, repository DTOs, `features/search/service.ts`, SQL and NPR quote arithmetic are unchanged. The additional field-error map is a frontend API, not a new backend transport/schema contract. No dependency was introduced.

### Actual validation

| Check                              | Final result                                                                                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run test`                     | **369/369 unit tests, 18 files passed**; 29 new query/form/handoff cases                                                                            |
| `npm run typecheck`                | Passed, strict TypeScript retained                                                                                                                  |
| `npm run lint`                     | Passed, zero warnings                                                                                                                               |
| `npm run build`                    | Production build passed                                                                                                                             |
| `npm run test:marketplace`         | **18/18 passed**, nine existing preview checks plus nine refinement checks                                                                          |
| `npm run test:feedback:production` | **11/11 passed**, including no live fetch/inventory, production fixture exclusion, contextual planner handoff and accessible invalid-query feedback |
| `npm run test:home`                | **25/25 unchanged homepage checks passed**, run separately after restoring canonical initial marketplace values                                     |

**54 browser checks passed in total.** New coverage includes unsent draft/disclosure preservation, actual native GET with repeated checkboxes, both reset locations, independent comparison clearing, applied-filter and comparison-only history, delayed navigation in both directions, a programmatic attempt during a locked transition, invalid group/budget focus, Escape restoration and canonical planner preferences. The shared numeric-price rules are also covered by the existing reference-pricing tests; no hosted SQL/API pricing or security test ran.

New responsive captures/checks cover **320/375/768/1440px**, normal and 200% root text size, at least 44px Apply controls, reduced motion and desktop/mobile axe scans. Existing six-width coverage remains. Scans passed under WCAG 2/2.1/2.2 AA tags; manual screen-reader testing and complete accessibility certification remain outside this evidence.

Screenshots in ignored `test-results/marketplace-turn2a`:

- `public-{320,375,768,1440}-viewport.png` and `public-{320,375,768,1440}-full.png`: real public **unavailable** UI, without synthetic offers.
- `filters-{320,375,768,1440}.png`: isolated development filter UX, visibly labeled demonstration content.

Reviewed public desktop/mobile and narrow filter screenshots. No homepage screenshot/style change was used to implement this turn.

### Local runner isolation and resolved checks

An existing owner dev server holds the main checkout's Next dev lock. Marketplace tests now create a local allowlisted source copy in ignored `test-results/marketplace-turn2a/dev-site` and use **localhost:3127**, without reusing/stopping that server. No environment files, Git state, Auth release worktree, SQL or backup files are copied; no software is installed. The existing parent dependencies are reused. The snapshot currently produces a benign multiple-lockfile/root-inference warning; production application configuration is unchanged. Production/home checks use temporary localhost:3126 servers. Per-mode artifact directories prevent trace collisions between suites.

Initial assertions were corrected to distinguish unsaved budget text from canonical `.00` values after applying filters and to include the required traveler-label marker. Concurrent suites initially collided in shared trace output; dedicated output directories resolve that tooling failure. The unchanged homepage suite caught raw-versus-canonical departure initialization, corrected in the marketplace helper. Transient duplicate streamed-element selectors occurred during a loaded concurrent homepage run; its final standalone 25-check run passed without changing homepage code/tests. These earlier attempts are not counted as successful runs or hidden by retries.

### Remaining boundaries

- Live inventory, agency verification evidence, actual prices/availability and public catalog completeness remain backend-dependent. The repository stays disabled; no readiness flag or environment toggle was added.
- The planner supports its existing preset hubs/seasons and one destination. This change does not add arbitrary origin fields, date-range planning or account persistence.
- Card/media fallback polish, sponsored placement limits/badges, out-of-range page URL canonicalization and richer comparison management remain deferred audit items; no Turn 2B implementation began.
- No migration, hosted Auth/API test, fixture/cleanup operation, deployment, push, promotion, billing/settings change or other-project access occurred. Database security and recovery remain unverified beyond their prior bounded evidence. Deployment remains **NO-GO**.

## Implemented surfaces

| Route                                                | Current behavior                                                                                                                                                                         |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/packages`                                          | Responsive destination search, URL filters, sorting, loading/invalid/error/unavailable states. The public repository always returns unavailable; no invented package count or inventory. |
| `/packages/compare`                                  | Safe public unavailable state. URL selections do not authorize access or prove package existence.                                                                                        |
| `/agencies/[agencySlug]/packages/[packageSlug]`      | Agency-scoped route matching per-agency slug uniqueness. Neutral unavailable response while reads are blocked; malformed slugs return not-found.                                         |
| `/ui-preview/marketplace`                            | Development-only search, cards, multi-agency results, pagination and conspicuously synthetic inventory.                                                                                  |
| `/ui-preview/marketplace/compare`                    | Development-only responsive comparison of up to four eligible packages under the same group/date assumptions.                                                                            |
| `/ui-preview/marketplace/[agencySlug]/[packageSlug]` | Development-only editorial details, gallery, itinerary, inclusions/exclusions, group-price breakdown, conditions and related journeys.                                                   |

All marketplace preview routes return 404 outside `NODE_ENV=development`, before dynamically importing fixtures. Public routes never import that inventory. Environment variables/query parameters cannot enable fixtures on the public repository. No save, payment, booking or inquiry success is simulated. There is no new inquiry submission endpoint.

Homepage search and destination cards now navigate to `/packages`. Local itinerary previews, downloadable trip briefs, glow/focus/reduced-motion behavior and legacy homepage `q` bookmarks remain. A completed local brief can forward its destination, origin, group, budget range, duration and interests into package search.

## Search and comparison

- Server normalization validates destination aliases, origin, travelers, total-group NPR budget bounds, duration, Nepal calendar dates, interests, type, availability, sort, page and comparison IDs. Invalid filter values produce an invalid-search state instead of silently broadening results. Season is retained as a planning preference, without implying date availability.
- URL state preserves filters/selections across details, comparison and back/forward. Applying filters uses real Next client navigation with pending feedback. Comparison mutations wait for navigation to finish so consecutive selections cannot overwrite an earlier pending selection.
- Matching uses normalized destination relationships, multi-stop associations and supported aliases, rather than titles. There is no agency deduplication or agency-count cap. Six **packages** appear per organic page. The test scenario contains twelve packages from ten agencies, including repeated agencies.
- Strict filters cover origin, group size, duration, interests, type, dates and group budget. Unknown necessary excluded costs cannot qualify as a known whole-trip budget. Missing/stale/on-request/unknown capacity never becomes confirmed availability; closed/sold-out/insufficient dated offers are excluded.
- Provisional organic order uses destination/interest relevance, reconfirmation freshness and stable ID. Subscription prices/promotions never enter that score. Eligible Sponsored placements render separately with a visible label and the same eligibility/filters.
- Comparison revalidates IDs and eligibility under the same group/date assumptions. Unknown/ineligible records are omitted. Unspecified terms are explicit. The four-selection UI limit does not restrict search inventory or agency representation.

## Domain and integration boundaries

`features/search` owns normalization, orchestration, eligibility, public projection and ranking. `packages` owns candidate/public contracts, agency-scoped paths, draft RPC validators and the server-only blocked repository. `pricing`/`availability` own shared pure V1 rules. `inquiries/contract.ts` prepares minimal request validation, not a collecting endpoint.

Public projection explicitly selects fields, including nested agency/media/fee/itinerary fields. Adding private metadata to a candidate therefore does not implicitly serialize it. RPC validators strip unknown fields; quote parsing binds package, revision and travelers. `src/lib/supabase/database.types.ts` remains empty. No pretend generated types, unsafe client cast or service-role client was introduced.

The group quote is a **reference implementation** of the draft SQL: integer NPR minor units, exact BigInt intermediates, amount bounds, person/group tiers, mandatory person/group trip/day/night fees, nonoverlapping scopes, exclusive sales expiry and full travel-date coverage. Included/optional fees are not added twice. Missing mandatory amounts, ambiguous rules, invalid fee units, negative amounts, overflow and unsupported discount classifications yield Request Quote. Discounted tiers are supported; coupons, percentage/stacking and child/room pricing remain unsupported. No floating-point rounding or currency conversion occurs.

The repository requires a complete candidate set and the effective reconfirmation policy. Incomplete catalogs/invalid policies cannot produce misleading counts. Pure local callers use the provisional 30-day default; a future live repository must supply the actual hosted setting. Date expiry uses Nepal calendar dates; subscription/sales validity uses UTC instants.

## Live Supabase blockers

1. Nine migrations are unapplied. Required tables, actual history, public visibility and RLS have not been independently verified on the hosted target.
2. All 210 pgTAP assertions remain prepared, unexecuted. Mocked eligibility/privacy/quote tests do **not** prove hosted RLS, cross-tenant isolation, pricing or subscription correctness.
3. Migration 008's `catalog_packages` caps output at 100 with no cursor/offset or authoritative total. Locally paginating those rows would omit later agencies. Its projection also lacks several filtering/ranking fields: destination/origin/interest relationships, style, availability and media.
4. Location aliases need a reviewed public resolution path. Agency-scoped slug resolution, effective settings, cancellation/verification semantics and licensed remote-media handling also need reviewed mappings.
5. Live prices must use/reconcile with `public.quote_package`, bound to the selected published revision/group/date. Reference arithmetic must be checked against that approved hosted RPC; local success is not SQL certification.
6. Inquiry activation needs identity where applicable, consent/retention decisions, origin/CSRF checks, durable abuse limits, idempotency, tenant derivation and the backend-only RPC. Client-supplied agency/total values are never trusted.

No new SQL/projection or competing schema bypasses these gaps. Follow the existing [cloud approval/testing plan](supabase/CLOUD_TEST_PLAN.md). After approved application and real tests, generate types and review complete paginated public queries, DTO mappings and canonical quote reconciliation before replacing the blocked repository. No flag alone activates live reads.

## Visual state

`stitch-reference/ghumne-v2-approved.png` is **missing**, checked 2026-10-21. Only the earlier `supabase/stitch-reference/index.html` exists. The six-destination composition, scenic split Finder, remaining homepage photography and V2 parity comparison are blocked. The previous layout is preserved rather than inventing missing details.

New pages reuse the approved palette, local Playfair/Jakarta typography, controls, focus and reduced-motion rules. The demonstration gallery uses the licensed Langtang image with explicit illustrative captions and attribution; it is not actual Mustang package photography. Public pages show no invented package photographs. Remaining soft homepage photographs need licensed replacements/art direction before release.

Generated screenshots are under ignored `test-results/marketplace`: `demo-*` show fixtures; `public-search-*` show the unavailable public surface. Homepage captures remain under `test-results/homepage`. These demonstrate rendered behavior, not parity with the absent reference. Executed results are in `PROGRESS.md`.

## Executed verification

| Command                            | Result                                                                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                    | Formatting, zero-warning ESLint, strict TypeScript, offline SQL parsing, 185 unit tests in 11 files and production build passed.                                                    |
| `npm run test:home`                | 19/19 passed; existing planning/glow/navigation behavior and real search handoff preserved.                                                                                         |
| `npm run test:marketplace`         | 9/9 passed; preview filtering, multi-agency pagination, details, comparison, error/empty recovery and accessible responsive layouts.                                                |
| `npm run test:feedback`            | 6/6 passed; existing feedback, retry, doubled text and not-found recovery.                                                                                                          |
| `npm run test:feedback:production` | 7/7 passed; public unavailable state, no external inventory requests, input regression coverage, real destination navigation, neutral direct URLs and production fixture exclusion. |

Total: **185 unit tests and 41 unique browser tests**. After the final sponsored-card layout adjustment, three preview reflow/accessibility/capture checks were repeated successfully. One production run stalled during a full-page screenshot; the same check passed on its focused rerun, followed by a complete successful production suite. No failing check was skipped or assertion weakened.

Reflow checks cover 320, 375, 390, 768, 1024 and 1440px with normal/200% text. Tested pages respect reduced motion. Automated axe scans report zero violations on scanned desktop/mobile states; this is not an exhaustive accessibility certification. Rendered search/details/comparison screenshots were inspected for consistency with the current homepage palette and typography. The absent V2 reference prevents its requested parity review.

All SQL parsing is offline. No migration, pgTAP assertion, RLS probe or live quote/subscription test executed. Local fixture results cannot certify database security or real automatic matching.

## Next work and decisions

- Supply the V2 image; finish its layout/photo details and repeat desktop/mobile comparison.
- Approve target/migration execution and run real role/tenant, pricing, subscription, availability, inquiry and promotion tests. Preserve hosted Cloud only, without Docker/WSL/Linux.
- Review full server pagination/filtering, public aliases/settings/DTO enrichment and remote media. Finalize relevance weights, sponsored allocation/surface limits and verified-badge evidence.
- Finalize commercial plans, agency verification/appeals, consent/retention and inquiry controls. Implement auth/agency/admin workflows separately.
- Add approved genuine agency inventory and licensed package media; activate the reviewed adapter only after database verification. Account saving, sending contacts and booking remain unavailable.

No hosted database operation, credential change, migration application, deployment, billing activation or other-project access occurred here. Earlier uncommitted database-review changes are preserved.
