# Ghumne V4 frontend review

20 December 2026. Four connected experiences, local frontend only. Runtime source is `test-results/ghumne-v4-4e7c1743-e247-43ab-b736-4813258f2a54/site`. The older dirty checkout and V3 source remain separate. This is not a new immutable Auth release or a deployed application.

## Product and design

Exactly four primary experiences: **Ghumne Discover, Ghumne Passport, Ghumne Challenge and Ghumne Together**. Saved trips, Account, agency information, destination guides, comparison and Trip Finder remain supporting capabilities. No Quest, Mystery or extra independent product is introduced.

The original logo, Forest Green `#173D38`, Sand `#D5C6AD`, Terracotta `#C26A43`, Warm Ivory `#F6F2E9`, Deep Charcoal `#26342F`, Jakarta/Playfair typography, Nepali font and existing control/container/radius/focus tokens are retained. No dependency or UI framework was added. New pages use restrained editorial headings, borders, warm inset surfaces, compact summaries and factual photography rather than neon, decorative gradients or animated gamification.

The homepage headline and licensed Langtang composition remain. Four entry cards sit directly after the hero. Each explains the experience and its current local/unavailable boundary. Desktop navigation has four primary destinations plus support links and a native Discover shortcut disclosure; the mobile dock has the four experiences plus Account. The dock hides while a mobile menu is expanded or focus remains inside an explicitly marked local form. This prevents competing navigation and protects pointer targets during keyboard dismissal. Original planner handoff/history logic is preserved.

## Feature readiness

| Experience                | Implemented frontend                                                                                                                                                                  | Live boundary / limitations                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Discover                  | New `/discover` entry; existing 12 destination guides, canonical search, budget/date/group filters, comparison, saved ideas, categories/seasons and personal brief                    | Existing public repository remains unavailable. No fake offers, agency verification, prices or availability activated                                         |
| Passport overview         | Guest/self-recorded passport; districts/provinces, memory count, earned milestones, 77-district progress and latest memories                                                          | Device-local, not an identity document, verified travel or account sync; no invented profile photograph/name                                                  |
| District exploration      | Seven provinces, all 77 districts, search/province/status filters, aliases for split districts, per-district status/history and actual existing guide/package entry links             | Accessible directory/map-ready interface. Licensed accurate boundary artwork was not established, so no approximate map was drawn                             |
| Memories                  | Create/edit/remove bounded text records, past/present date validation, local photo preview, explicit selected-summary copy                                                            | No upload or persisted image; notes/date/IDs excluded from share summary; local privacy is not encrypted account storage                                      |
| Achievements              | First/5/10/25/50/77 districts and seven provinces, derived from actual self-recorded local data; earned/locked/progress states                                                        | No credential, location verification, money or partner reward                                                                                                 |
| Daily Challenge           | Three sourced five-question sets; four answers, ten-second absolute deadlines, timeout catch-up, answer feedback, explanations, local Nepal-day attempt reservation, 3/2/0 GP scoring | Client state is resettable and not anti-cheat. No authoritative points, live rewards or cash value                                                            |
| Practice/results          | Untimed zero-point practice, results/explanations/source links, refresh-safe completed daily history                                                                                  | Practice is not a scored attempt; no server/email integration                                                                                                 |
| GP/rewards                | Derived local balance/history, participation streak, digital milestones, future partner reward categories, unavailable weekly/monthly rankings, personal stats                        | No redemption/transfers/payments. Synthetic leaderboard layout appears only in actual development, never Production                                           |
| Together discovery        | Two distinct community/agency sections; filterable own private drafts by actual destination/departure/date/duration/capacity/budget/interest metadata                                 | No fabricated active groups. Agency departures are the planned first future live offering; companion matching is unavailable                                  |
| Together creation/details | Guided three-step create/edit/review/save, user estimates, proposed dates/preferences/itinerary, local organizer/alias information, selected-summary copy                             | Save is never Publish. Draft places are not seats; no verified organizer or availability                                                                      |
| Request/safety states     | Clearly simulated pending/accepted/declined/withdrawn/unavailable states; private report/block reminders                                                                              | No actual requests, memberships, enforcement or moderation; no contact details published                                                                      |
| Private workspace         | Itinerary/requirements, planning aliases, saved package references, personal preferences/votes, destination ideas, rough expense splits, quotation draft and explicit draft removal   | No shared accounts/live poll, payment collection, messaging or inquiry submission. Package references are rechecked only when a future live repository exists |
| Account overview          | Existing protected AccountPanel plus compact local summaries, next private plan/brief, Passport/Challenge/GP, groups, memories, saved entry and recent local activity                 | Profile/Auth authority remains server-side. Login does not synchronize browser records; existing signup/recovery gates remain                                 |

## Routes

Added `/discover`, `/passport`, `/passport/districts`, `/passport/districts/[district]`, `/passport/memories/new`, `/passport/memories/[id]/edit`, `/passport/achievements`, `/challenge`, `/challenge/play`, `/challenge/result`, `/challenge/rewards`, `/together`, `/together/create`, `/together/[id]`, `/together/[id]/workspace`. Existing `/`, `/account`, navigation/footer, robots and sitemap presentation were extended. Existing package, agency, saved, destination, Auth and planner URLs remain.

Private local experiences are noindex/no-referrer and excluded from the sitemap. Only public editorial `/discover` was added to it. A local draft identifier does not retrieve a record from another browser or any server.

## Reusable architecture

- `features/experiences/{districts,passport,questions,challenge,together,contracts,translations}.ts`: factual catalogue, bounded Zod models, pure progress/scoring/filter/estimate functions and future integration ports. They do not introduce another database schema.
- `components/experiences/local-store.ts`: validated storage, stable hydration snapshots, cross-tab notifications, bounded writes, explicit errors/reset and cooperating-tab Web Locks for daily attempts where available.
- `shared.tsx`: experience headings, feature tabs, local disclosure, loading/error feedback, stats and confirmed scoped reset.
- Passport, memory, Challenge, Together/create/workspace and account components compose existing buttons, photography, language, saved-reference and private inquiry-draft components.
- `nepal-day.ts` reconciles static prerendering to Asia/Kathmandu without freezing a build date into the daily interface.

No Auth handler, transport, proxy, policy, migration, package repository, verified pricing or availability implementation is changed. The optional account shell setting changes presentation/gutters only. Full saved/planning tools remain on `/saved`; account uses compact summaries instead of duplicating those full tools.

Two existing frontend lifecycle corrections accompany integration: recovery terminal feedback focuses its committed DOM target through a layout effect instead of a one-frame callback, and initial marketplace focus defers to an active header target. Provider requests, response trust, cookies, permissions, canonical queries, drafts and comparison calculations are unchanged. These editable V4 changes are separate from the preserved frozen/sealed Auth releases.

## Privacy, state and failure behavior

Three versioned keys hold Passport, Challenge and Together records. Invalid/oversized values show an error and are not silently overwritten. Reset requires explicit confirmation and affects only that feature. Cross-tab updates reread the latest data; distinct records are merged by identifier. Simultaneous edits of the same record remain a local last-writer limitation. Clearing browser data can permanently remove records and reset demonstration points. No account restore or synchronization is implied.

Visit progress deduplicates memories and manual visits; clearing manual status never secretly deletes a memory. GP history is derived from unique completed daily attempts rather than a separately mutable balance. Daily deadlines survive refresh/background time. Future partner rewards and real group membership have no active mutation path. Copy actions require explicit review and exclude private notes/member identifiers. Photographs remain object-URL previews and are revoked on change/unmount.

## Sources and photography

The factual district counts/names are cross-checked against the [NSO Census 2021 report](https://censusnepal.cbs.gov.np/results/files/result-folder/Internal%20Migration%20in%20Nepal%20Report.pdf), [MoHA directory](https://www.moha.gov.np/en/office-directory) and [province/district list](https://en.wikipedia.org/wiki/List_of_districts_of_Nepal). Nawalpur/Parasi and East/West Rukum are represented separately. No map artwork was copied.

Each of fifteen original quiz questions carries its factual source (NSO, UNESCO or Nepal Tourism Board). No current fees, altitude figures from outdated descriptions, live travel advice or festival dates were invented. The photograph question uses the existing licensed Phewa Lake image. Existing Commons author/licence/changes metadata and visible credits are reused, with reliable missing-image presentation. No new external image asset or unverified photograph is introduced.

## Validation and known limits

Actual validation, failures, repetition counts, screenshot paths and visual inspection are recorded in `GHUMNE_V4_QA_REPORT.md`; do not infer hosted success from screenshots or mocks. Common controls retain EN/NP translations. Long editorial prose, question content, district transliterations and native-language editorial review remain incomplete; English fallback is explicit. Physical iOS/Android and assistive-technology field testing remain outstanding.

The refreshed 32-screen set and eight top-of-page contact sheets were reviewed on 21 December. The existing hero composition, logo proportions, typography and brand colours are retained. Native progress bars now use Forest Green; the timer begins at ten; mobile forms and populated cards reflow without clipping at 320px/200%. The Together workspace remains deliberately form-oriented and can benefit from a later copy-density review before live collaboration. A broad-suite account hydration warning and development cold-navigation/cleanup failures remain documented QA gates; the local suite is not described as uniformly green.

The exact change list and baseline/source hashes are in `GHUMNE_V4_CHANGE_MANIFEST.json`. All V4 work remains local. Backend persistence, Auth/email/RLS runtime validation, agency eligibility, moderation, member privacy, authoritative points and partner rewards require the separate gates in `GHUMNE_V4_BACKEND_REQUIREMENTS.md`. Deployment remains **NO-GO**.
