# Ghumne V4 integration into the original application

21 December 2026. Authorized local integration. No commit, push, deployment or hosted operation.

## Active application

The active application is now the original `C:/Users/Acer/Desktop/CODE/GhumneAd` project. Discover, Passport, Challenge and Together are routes of that application at `http://localhost:3000`. V3 and V4 snapshots remain preserved as review evidence; neither is a separate application users must run.

The running port-3000 server serves the original project's **development application**, on both IPv4 and IPv6 localhost, with outbound hosted traffic blocked and private environment files excluded. One Next.js instance owns both addresses. A private loopback proxy on port 3001 is test containment, not another product application. The ordinary `npm run dev` command remains Next.js's default port 3000; it does not start a second V4 project. The Production build was verified separately. Test-suite servers on other ports are temporary processes and close after their checks.

An existing original-project development server on port 3000, another on 3001, and the integration's temporary IPv4 Production QA server were found during verification. Their exact process/source ownership was checked before stopping only those three processes. This removed the IPv4/IPv6 overlap and the development-cache lock; a single root-project development server now serves `localhost:3000`. No unrelated project process was changed.

## Source review and preservation

The reviewed V4 manifest is pinned at SHA-256 `ed89bc4b029a5f24d9bc075b6bdd33b76bfba80c506174c364e5705c90035067`. Its 408 inputs matched the snapshot except `next-env.d.ts`, which Next had regenerated for development route types. That generated file was not transferred as application source.

Before integration, 438 existing source/configuration/test/documentation files were copied into `build/ghumne-v4-integration-4c59388e-9ada-49ee-bdd9-260d86c06678/original`, with SHA-256 inventory in task `baseline.json`. Of the 408 proposed inputs, 203 already matched, 116 were missing, and 89 differed. The original project lacked the complete V3 frontend foundation; those reviewed dependencies were therefore included alongside V4.

Every differing application file selected for transfer matched the shared Git base `fc646c20bb8c64cad17ecde28f97b340c280e091` before the approved V3/V4 changes. Conflicting unrelated scripts, private/configuration examples, database documents, migration 002 and SQL test changes were preserved. The intentionally deleted `.gitkeep` was not recreated. No source file was removed.

All package dependencies and lockfile bytes are unchanged. Only additive frontend validation commands were merged into `package.json`; original scripts remain. Destination photographs, their source/credit records and the Devanagari font come from the reviewed V3 foundation. The official logo and original artwork remain unchanged.

The existing connected-test server/driver was preserved. A separate **test-only** server entry and setup support verification against the original root without changing the original driver's assumptions. Test processes exclude private root `.env` files using a guarded filesystem adapter; those files are never renamed or edited. Only inert public configuration is used for local QA.

## Hydration investigation and fix

The persistent mobile dock read `usePathname()` during SSR and its first client render. `/account` renders a dock; `/login` does not. When the URL changes before the streamed layout's JavaScript arrives, those structures differ. A deterministic test held JavaScript, loaded actual `/account` server HTML, changed the browser path to `/login`, then released hydration. It reproduced the same React #418 HTML mismatch seen in the historical account browser-back failure.

`src/components/layout/mobile-dock.tsx` now reuses the existing `useHydrated()` server snapshot. The server and first client render both produce the stable empty dock fallback; the current route's dock appears after hydration. There is no warning suppression, arbitrary timeout or repeated focus loop. The existing header remains available during loading; keyboard/input-focus reconciliation and menu/planner/history behavior remain.

The account's device-local overview now uses the shared Nepal-day external-store hook instead of reading the wall clock directly during render. This also keeps the local summary current across Nepal midnight. It does not change identity, sessions, permissions or authoritative data.

New tests in `src/tests/e2e/v4-integration.spec.ts` exercise deliberate pre-hydration pathname changes in both directions. The initial Account-to-Login test failed with #418 before the fix. Both directions passed three repetitions after the fix and correction of the reverse test's email-field selector. The original account browser-back/private-data assertion remains unchanged.

## Functional integration

| Area              | Result                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Discover          | Existing destination guides, package discovery, comparisons, saved ideas, planner, categories and seasons retained in the original routes                       |
| Passport          | Directory of 77 districts, local visits/wishlist, memory create/edit/remove, local photo preview, calculated achievements and explicit sharing                  |
| Challenge         | Five-question timed local attempts, untimed practice, explanations, Nepal-day history/streak and nonredeemable local GP                                         |
| Together          | Private local create/review/edit, simulated request states, planning workspace, aliases, shortlist/preferences and estimates; no publication or real membership |
| Account           | Existing independently authorized account panel with compact permitted device-local summaries; no inferred login or account synchronization                     |
| Navigation/design | Official logo, existing colours/fonts, four primary entries, support links, mobile dock/menu and preserved planner handoff/history                              |

## Validation

All source checks below ran against the **original root**, not the historical isolated V4 snapshot. All final commands returned exit code 0 unless explicitly marked as a retained diagnostic. Tests execute actual local application code with hosted traffic blocked. Mock Auth evidence does not establish hosted Supabase/Auth/RLS/email readiness.

Evidence root: `build/ghumne-v4-integration-4c59388e-9ada-49ee-bdd9-260d86c06678`.

| Check                                                                  | Actual result                                                                                                                                    | Evidence within that root                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Full unit suite                                                        | 1,033 passed across 41 files                                                                                                                     | `unit-92a794cf-caeb-4744-b878-861140da7ca2`                                     |
| Production build                                                       | Passed; 38 static pages generated                                                                                                                | `build-ad436b70-cfc5-4ebf-8ad2-bb79c988ca9a`                                    |
| Strict TypeScript                                                      | Passed after final test edits                                                                                                                    | `typecheck-27f61e84-e906-4c81-992f-0cf773a0e923`                                |
| ESLint                                                                 | Passed, zero warnings                                                                                                                            | `lint-0f83c8f5-f96d-4f1b-8979-ba1adf8aaca3`                                     |
| Full local Production browser suite                                    | 268/268 passed, including Auth/public, V3/V4, history/focus and Production fixture exclusion                                                     | `production-c91f33ec-e71b-4476-bfd0-267934091ba1`                               |
| Connected Auth mock suite                                              | 55/55 passed through actual local handlers                                                                                                       | `connected-7edd1ee8-d85d-4615-998e-4f6bf182b7dd`                                |
| Deliberate pre-hydration pathname changes                              | 6/6 passed, three repetitions in each direction                                                                                                  | `production-a2e12dd0-18bd-4b39-8bb4-7fa4b28544a6`                               |
| Original account browser-back regression                               | 30/30 consecutive passes                                                                                                                         | `production-34699150-067a-415c-9aee-1cf6115fb20c`                               |
| Exact-case local dependency audit                                      | 287 source files, 776 imports, zero unresolved/case errors and zero private-key-pattern paths                                                    | `source-import-case-audit.json`                                                 |
| Original application on localhost:3000                                 | 3/3 connected journey cases passed at 320, 375 and 1440px; each exercises all four experiences, real decoded images and device-local save/reload | `localhost-test-receipt.json`, `localhost-test-1797854224716.log`               |
| V3 populated development marketplace on the same localhost:3000 server | 12/12 passed, including drafts, comparisons, details, agency/inquiry draft boundaries, eight widths and accessibility                            | `localhost-marketplace-receipt.json`, `localhost-marketplace-1797854308911.log` |

The localhost connected journey saves a private Passport memory and checks the district progress, completes five untimed Challenge questions with zero-point practice messaging, creates a private Together draft and verifies saved workspace notes after reload, and exercises Discover navigation. It also checks zero public commercial cards, unchanged origin, no page errors and 320px enlarged-text overflow. The separate full Production suite verifies that development package/agency fixtures remain unavailable in Production.

Twelve final localhost development screenshots are retained in `build/ghumne-v4-integration-4c59388e-9ada-49ee-bdd9-260d86c06678/screenshots-localhost-final/`: `discover`, `passport`, `challenge` and `together`, each at 320, 375 and 1440px. Exact source paths and image hashes are in task `screenshots-localhost-final.json`. The desktop Discover and mobile Passport captures were also visually inspected; the official logo, photographs, typography, navigation and reflow are intact. The Next development indicator appears in these screenshots and is absent from the Production build.

Scoped formatting passed for the changed source/configuration/test/report inventory (`format-6822c05a-bf82-4751-aeca-a34e9fb0c188`). Historical document bodies were preserved rather than reformatted. The final formatting check and exact manifest hash are retained alongside the other task receipts.

### Retained diagnostic failures

The first unit run passed 1,032 tests and failed one existing static test-output guard because new configurations assigned a prevalidated output variable rather than using its required direct guard call. The configurations were corrected; the original test assertion was preserved. An initial build caught an optional tuple value in the new regression test; the tuple was made explicit. The pre-fix hydration test reproduced #418. Its reverse-direction experiment also exposed a test email selector inconsistent with the existing login label; the selector was corrected to the actual accessible field name.

The first separate development runner stopped before assertions because the existing original-project development process already held `.next/dev/lock`. No lock file was deleted. After process consolidation, three direct localhost development smoke cases timed out while the private-memory form remained in its SSR loading state. A separate diagnostic confirmed all scripts returned 200, no page errors, but the local `/_next/hmr` WebSocket exchanged zero frames. The test-only proxy had not forwarded WebSocket upgrades, leaving Next's development debug/hydration connection pending. The proxy now forwards only the exact local Next development endpoints, with the same port/host/network restrictions. The follow-up diagnostic showed `[HMR] connected`, received frames and a ready, interactive memory form. Application feature code was not changed for this test-infrastructure problem.

Early screenshots were captured before offscreen lazy photographs decoded. The local screenshot helper now loads and verifies each actual image before capture; the earlier evidence is retained. Windows process-start/bind restrictions and the temporary automatic approval-review usage limit were recorded as infrastructure interruptions, not application passes. No failing suite was silently retried or converted to a successful exit code.

### Preservation

`preservation-final.json` verifies all 438 original backed-up files against the explicitly permitted changes: zero unexpected changes and zero removed source files. All 105 existing Auth authority/Supabase/SQL paths and the package lockfile retain their original bytes. The reviewed V4 snapshot retains its pinned source hashes, excluding only generated `next-env.d.ts`. The original frozen Auth checkout remains Git-clean at `ad0eaced8b15e5edeb2ab175b98b283f93252da5`; both sealed packets and the sealed archive verify. Historical source, archives and test artifacts were not deleted.

The root Git HEAD remains `c7fba74bd44f713c1feea56fadba329aca63d18f` on `frontend/design-preview`. This integration is uncommitted local work. `GHUMNE_V4_INTEGRATION_MANIFEST.json` records exact changed paths, before/after hashes and complete application inputs; it is an audit inventory, not permission to stage the broader dirty tree.

## Retained limitations

Live inventory, inquiries, synchronized Passport data, real groups/messaging, partner rewards and redemption remain disabled. The sourced district directory is the map-ready fallback. Complete Nepali editorial translation and physical-device/native screen-reader review remain outstanding. No Supabase, database, Auth-security, SMTP or deployment setting was changed.

The existing frozen Auth checkout, sealed candidate, verification packet and archives remain unchanged. The integration manifest and final preservation receipt document this separately from functional test results. **Local original-project integration: GO. Deployment: NO-GO** pending separately authorized hosted validation and release work. No new release candidate, commit, push or deployment was created.
