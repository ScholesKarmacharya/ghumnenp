# Ghumne Stitch homepage implementation

Updated: 2026-10-24. Reference: the complete owner-supplied `supabase/stitch-reference/index.html` (86,690 bytes). No screenshot or separate stylesheet/image export accompanies it. The HTML, inline Tailwind configuration, all seven sections, font definitions and 16 image URLs were inspected before implementation. The reference file is unchanged and is never served by the application.

## Turn 1 — approved homepage refinements complete locally

The existing headline, Himalayan photo/crop, desktop 862px hero, section order, five-destination composition, typography and brand tokens are retained. The hero now explains the multi-agency marketplace under development and leads with **Create your trip brief**. Package discovery and season labels do not imply live inventory or availability. Mobile-only padding, hero height and search-grid adjustments reduce unused space; controls retain at least 44px height. Destination copy explains package discovery, and **How agency publishing will work** opens the existing informational panel.

Itinerary metadata now separates display locations from canonical planning destinations: **Mugu, Karnali → rara** and **Kathmandu & Bandipur → bandipur**. The heritage card explains the Bandipur starting focus; discovery still supports one destination. No destination validator was weakened. Links preserve query preferences and the latest unsent choices from the planner/hero, including destination, travelers, hub, season, duration, budget and explicitly empty interests. Invalid group input blocks handoff instead of being replaced. These are local browser preferences, not saved trips or agency submissions.

The short duration filter now includes **1–7 days**, with **8–14 days** as the next band. Western Nepal and Heritage filters use the actual metadata; unsupported Dolpo/Bardia filter labels were removed. Editorial cards retain example labels and one section disclosure, without repeated unpublished-price placeholders. Scrolling through journeys no longer activates the separate `/packages` route. Mobile menu, sticky header, keyboard focus and reduced motion remain covered. Photo links have a white/Forest double focus ring, including simultaneous hover/focus; planning helper text is more readable.

Changed files for this turn only (other dirty worktree files predate it):

| Purpose                                      | Files                                                                                                                                    |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Composition/SEO                              | `src/app/(public)/page.tsx`                                                                                                              |
| Hero/discovery/journeys/planning/agency copy | `src/components/home/{home-hero,destination-grid,package-showcase,trip-finder,agency-section}.tsx`                                       |
| Preference handoff                           | `src/components/home/home-enhancements.tsx`, `src/features/home/{planning,content}.ts`                                                   |
| Navigation/focus                             | `src/components/layout/site-navigation.tsx`, `src/app/globals.css`                                                                       |
| Regression tests                             | `src/tests/unit/home-planning.test.ts`, `src/tests/e2e/homepage.spec.ts`                                                                 |
| Validation scope                             | `tsconfig.json` excludes ignored `test-results` release copies, consistent with ESLint; strict application/test checking remains enabled |
| Documentation                                | `HOMEPAGE_IMPLEMENTATION_REVIEW.md`, `PROGRESS.md`                                                                                       |

Actual final validation:

- **340 unit tests / 17 files passed**; new cases cover both canonical handoffs, all itinerary identifiers, explicit preference preservation, empty interests, open-ended preferences and duration boundaries 0/1/6/7/8/14/15.
- **25 homepage production-browser checks passed**, including both complete itinerary → brief → package-search flows, edits in both forms, invalid traveler preservation, filters, navigation, keyboard/touch, reduced motion and white/Forest focus contrast.
- **7 existing public production-browser smoke checks passed**; private/demo inventory remains unavailable and developer previews return 404.
- Strict TypeScript, zero-warning full-repository lint and production build passed. No new dependency or asset was added.
- Reflow passes at **320/375/390/768/1024/1440px**, at normal and doubled root text size; search controls and brief CTA meet 44px minimum height. Desktop/mobile axe scans report zero violations under WCAG 2/2.1/2.2 AA tags; this is not a complete manual accessibility certification.
- Screenshots: `test-results/homepage-turn1/homepage-{320,375,768,1440}-{viewport,hero,full}.png`, plus planning/story/desktop section captures. Captured with reduced motion for settled content. Reviewed desktop, tablet, 375px and 320px captures. The screenshot test captures the untouched header before section-only header hiding to avoid Chromium sticky-layer paint artifacts.

Initial browser failures were test synchronization/selector issues: a package-link transition needed an awaited URL, the traveler alert selector also matched Next's route announcer, and keyboard/scroll checks needed explicit focus/hydration readiness. Corrected checks pass. The first restricted Windows run also required stopping its own temporary server after tests completed; the final runs shut down normally with local process permission.

Limitations retained: public marketplace data and matching remain disabled; no live availability, quote, booking, agency account or database security is validated here. Search supports one destination, not a multi-stop itinerary. Existing nonhero reference photos remain low resolution with unconfirmed release rights; the heritage image contains embedded interface strips. Those assets were preserved rather than replaced during this turn. No new loading simulation was added to a page with local presentation data; existing loading/error/unavailable/empty boundaries remain intact. No backend/Auth source, database/configuration, hosted service or isolated Auth release was changed. No deployment, commit, push or Turn 2 work occurred; deployment remains NO-GO.

The following sections retain historical implementation/reference checkpoints; their older test totals and unapproved layout ideas do not expand Turn 1's scope.

## Implemented behavior

### New premium design request: partial implementation

The V2 request names `stitch-reference/ghumne-v2-approved.png`, but that file is missing as checked on 2026-10-21. Only the earlier HTML export is present. It contains five destination cards and a full-width planning form; the new brief specifies six destinations and a scenic split. Those structural changes and final desktop/mobile comparison are pending the new reference. This checkpoint does not certify completion of the new layout.

Implemented without changing that composition:

- Terracotta `Nepal.` accent, a 700ms once-only hero image settle and short staggered text/action entrances. Text begins visible rather than waiting for an opacity-zero animation.
- 225ms planning-link hover/focus treatment, 2px lift, subtle icon movement, keyboard/touch activation, header-aware scroll, heading focus with `preventScroll`, and a 1.2-second panel highlight followed by a 250ms fade. Repeated activation does not restart the highlight; query-prefill navigation remains intact.
- 420ms once-only reveals for selected headings/cards/guide images/agency content. Existing on-screen content is not held back; transforms do not change layout. Reduced-motion settings cancel reveals and disable movement/smooth scrolling while retaining brief nonmoving feedback.
- Destination/package image hover zoom and card lift; circular destination arrows; solid Ivory sticky header, scroll shadow and active section indicators; existing mobile menu behavior retained.
- Dynamic group-preference summary, native constraints plus visible traveler validation, truthful local brief completion, and an explicitly coming-soon partnership CTA. There is no fake matching, submission delay, agency registration, saved trip or commercial data.
- Licensed high-resolution hero replacement, attribution and a reproducible local optimization script. Other source photographs remain unchanged pending the new art direction and further licensed replacements.

Open details: sixth destination, scenic Finder composition and field arrangement, final package-card layout/filter transitions, remaining high-resolution photography and reference fidelity review. Live packages, actual pricing, saves and matching still require separately approved and tested database/application integrations.

The existing Next streaming/loading boundary requires JavaScript to reveal streamed page content in an ordinary browser. A no-JavaScript check exposed this existing limitation; it is not certified as supported by these enhancements. Loading/error boundaries have been preserved.

The server homepage composes reusable hero/search, destinations, itinerary previews, Trip Finder, value pillars, stories and agency sections. Header/footer navigation points to existing routes or actual homepage anchors. Presentation data/contracts and pure normalization/filtering/brief logic live in `src/features/home`. Interactive filters and planning use small Client Components; the route, images and other sections remain Server Components.

| Surface      | Working behavior                                                                                                                                                            | Data boundary                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Hero/search  | Native GET package search with destination, departure, season and group parameters                                                                                          | Public package route is guarded unavailable; no agency availability is implied                                    |
| Destinations | Five original-photo cards linked to package results; legacy homepage search/empty recovery retained                                                                         | No fabricated package counts or destination detail routes                                                         |
| Journeys     | Six explicitly illustrative itinerary cards, combined region/duration/culture filters, filter reset and no-results state                                                    | No agency identities, prices, reviews, verified badges, inclusions or available dates                             |
| Trip Finder  | Five preference steps, exact traveler count, total-group budget preference, generated brief/download and package-search preference forwarding; stale output clears on edits | No quote, booking, live match, account saving or network submission                                               |
| Stories      | Original lead/three-thumbnail composition and keyboard-operable preview disclosures                                                                                         | Full sourced articles remain in preparation; no fake authors or published dates                                   |
| Agency panel | Publishing-model explanation and functioning in-page navigation                                                                                                             | Subscription-aware packages are a planned integration; onboarding, payments and traveler services are unavailable |

Existing loading, public error/not-found and safe recovery boundaries remain. Local search/filter empty states are implemented. This page performs no remote data fetch requiring a simulated loader/error state. Future real queries must adopt the existing loading/empty/error conventions and public-safe typed adapters.

## Visual comparison

Rendered the original HTML and production homepage at 1440px and 390px, using locally cached source assets for the reference. The production hero now uses the licensed replacement described below; the original hero remains untouched for comparison. Full-page, hero and desktop section screenshots are in `test-results/homepage`; selected mobile section captures are included. Reference rendering is isolated test code, not a product route. Section captures hide the sticky/fixed header solely to prevent it obscuring the captured section; full-page captures retain the header. These compare the **earlier** export, not the still-missing newly approved design.

The cinematic Himalayan hero, exact heading, Playfair/Jakarta pairing, horizontal hierarchy, 1360px container, 48px desktop gutters, five-card destination bento (7/5 then 4/4/4), six-card three-column journey grid, five-step white planning panel, four principles, 7/5 story split, 7/5 forest agency panel and five-column footer follow the source. Photos retain the original ordering and centered cover crops.

Significant visible differences are deliberate and limited to the owner's palette/truthfulness requirements and responsive/accessibility corrections:

| Reference                                                                        | Implementation / reason                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mint backgrounds and deeper green source palette                                 | Exact approved Forest `#173D38`, Sand `#D5C6AD`, Terracotta `#C26A43`, Ivory `#F6F2E9`, Charcoal `#26342F`; pale insets mix sand/ivory. Terracotta accents meet their decorative role; normal-size links use readable colors. |
| Fixed header, sign-in/avatar and listing links with `href="#"`                   | Sticky header and working section/mobile navigation; future auth/listing controls are omitted. Hero plus header retains the 942px desktop stack, but the photo starts below the header.                                       |
| Hero search overflows/clips because of the export's grid/overflow rules          | All five controls fit on desktop and stack/reflow on mobile. A short explanatory label identifies preview search.                                                                                                             |
| Unverified package counts, agencies, prices, badges and protections              | Removed; visible preview/price-unpublished labels and truthful copy add some height. No fabricated stock is used to populate a marketplace.                                                                                   |
| Per-person budget and categorical traveler controls; pretend 42 matches          | Total-group preference and exact traveler count; destination/season fields carry search inputs; a local brief/download replaces unsupported matching. This panel is taller than the static source.                            |
| Payment escrow, licensed-agency, protection and commission promises              | Future publishing-process copy, without operational or accreditation claims. No payment/contact/deck/signup interaction is invented.                                                                                          |
| Published story authors/dates, full-guide links and source-less current guidance | Clearly labeled editorial previews with native disclosures. No medical, permit or current legal guidance is asserted.                                                                                                         |
| Full Material Symbols font                                                       | Small inline SVG icons with equivalent visual roles and decorative accessibility semantics.                                                                                                                                   |
| Desktop-centric fixed source layouts on small screens                            | Disclosure navigation, single-column destinations/journeys, wrapping stories/actions and responsive Finder choices; content remains usable with doubled text down to 320px.                                                   |

The original section composition and typography are preserved. New visible differences from that export are the Terracotta hero word, licensed hero photograph, restrained motion, preference summary, partnership copy and attribution. The photo scrims and subtle agency contour remain from the source. Fidelity to the newly approved reference remains unassessed until its path is available.

## Assets, SEO and performance

All 16 original source photographs remain available for the earlier reference comparison; `public/images/home/sources.json` retains their provenance. The product hero replaces the 512×217 source with **2560×1709 Langtang photography**, optimized locally to 514,618 bytes WebP from a 7360×4912 original. [Sunset in the Himalayas](https://commons.wikimedia.org/wiki/File:Sunset_in_the_Himalayas.jpg) © Sergey Pesterev / Wikimedia Commons is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Resizing/conversion/cropping and the display overlay are declared; the adapted image retains that license. Visible footer attribution, `public/images/home/photography.json` and `scripts/prepare-licensed-home-assets.mjs` document/reproduce it. Builds do not download assets.

The other 15 source photographs remain unchanged; most are 512px wide. The heritage source contains embedded interface strips. These still need appropriate high-resolution replacements and confirmed rights before release; no license claim is made for those owner-supplied source images.

Playfair Display regular/italic and Plus Jakarta Sans variable WOFF2 faces are hosted locally via `next/font/local`, with OFL license files retained. Images use static imports, `next/image`, declared responsive sizes, stable containers and blur placeholders. Hero fetch priority is high/eager; remaining images are lazy by default. No Google Fonts, image-CDN, Supabase or analytics request is made by the production homepage. No dependency or remote image allowlist was added. GET filtering renders on the server and therefore keeps `/` dynamic rather than statically cached.

The page has one descriptive `h1`, ordered section headings, English document language, dedicated title/description/Open Graph copy, meaningful photo alt text, labels/fieldsets, native controls, visible focus and a skip link. No fake Offer/Review structured data or invented production canonical domain is supplied. Automated scans do not replace manual assistive-technology or production Core Web Vitals assessment.

## V2 marketplace integration

Homepage search and destination cards now use `/packages`; navigation/footer package links point to that implemented route. The local preview-package planning links still prefill the Finder. A completed brief can forward group budget/duration/interests into the same search contract. Existing glow, focus, mobile navigation, summaries and reduced motion are preserved. New public package routes show unavailable states; the richer search/cards/details/comparison are demonstrated only in an isolated development route. See [marketplace review](MARKETPLACE_IMPLEMENTATION_REVIEW.md) and the current executed checks in `PROGRESS.md`.

The V2 integration checkpoint passes formatting, lint, strict TypeScript, offline SQL parsing, **185 unit tests / 11 files**, production build and **41 browser tests** (19 homepage, 9 marketplace preview, 6 feedback, 7 production). Reflow/200% text and scanned accessibility checks pass. No database test ran. The earlier totals below record the prior homepage-only checkpoint.

## Validation

Passed in the current refinement: formatting, zero-warning lint, strict TypeScript, **125 unit tests / 9 files**, production build; homepage browser suite **19/19**, existing feedback **6/6** and production smoke **1/1** (**26 browser tests total**). Desktop/mobile axe scans including WCAG 2.2 AA tags report zero violations. Reflow passes at **320/375/390/768/1024/1440px** with normal and 200% text. These checks do not verify full WCAG conformance, new-reference fidelity or database security. Detailed results are recorded in `PROGRESS.md`. Commands:

```sh
npm run check
npm run prepare:reference-qa
npm run test:home
npm run test:feedback
npm run test:feedback:production
```

The reference-QA preparation command only downloads the public renderer/icon font used by the original HTML into ignored test output. Run once, or again after clearing `test-results/stitch-assets`. It is not part of app builds or database work. On Windows, browser tests use installed Edge and need permission to clean up their own temporary localhost server. No Docker/WSL is involved.

Existing tests retain their behavior. Homepage coverage now includes search/preferences, filters and empty recovery, downloadable brief content/stale-output handling, planning hover/scroll/focus/timing/repeat suppression, reduced motion, traveler validation and dynamic summary, sticky active navigation, mobile touch/keyboard navigation, six widths at normal/200% text, automated desktop/mobile accessibility and reference screenshots. All homepage cases assert no browser runtime errors. Query navigation also checks that destination prefill and planning focus survive a client transition; unique component keys prevent duplicate form instances.

## Remaining integrations

- Apply the separately approved hosted-database workflow, execute the prepared RLS/pgTAP tests and generate actual schema types before enabling real package queries. Database security is **not verified** by homepage tests.
- Implement eligible public package adapters and shared matching/whole-group quotes using approved agencies, effective subscriptions, reviewed revisions, price and availability policies. Keep organic matches independent of paid promotion and label any future sponsorship.
- Activate database-backed package details only after review; destination editorial routes, reviewed full guides, authenticated saved plans and secure agency onboarding/inquiries remain pending.
- Confirm production image rights and obtain higher-resolution originals when available; assess production performance and assistive-technology behavior before release.
- Inspect the newly approved reference once the owner supplies its path, implement the six-destination/scenic-split composition and final card/form details, replace the remaining soft photographs with appropriately licensed Nepal images, and repeat desktop/mobile visual comparison. The earlier export remains the only available visual baseline.

No Supabase configuration, credentials, SQL migration or database test was modified for this homepage. No SQL was applied, service deployed, billing activated or other Supabase project accessed.
