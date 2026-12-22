# Ghumne V3 frontend QA report

19-20 December 2026. Local V3 frontend continuation. No commit, push, deployment, hosted Auth/Data API/SQL, email, SMTP, inquiry delivery or billing operation was performed.

Editable application: `test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site`. Base: `fc646c20bb8c64cad17ecde28f97b340c280e091`. The original dirty checkout was not used as a runtime fallback and was not overwritten. This is a new frontend working copy, **not a modification or revalidation of the sealed Auth candidate**.

## Final validation

| Check                                                        | Actual result                                                                    | Evidence                                                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| ESLint                                                       | PASS; zero-warning threshold                                                     | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/lint-04b9f45b-e3b4-4ff8-806f-d2ffde69cfe2`         |
| Strict TypeScript                                            | PASS; next typegen + tsc --noEmit                                                | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/typecheck-8ebf7973-cf55-47ce-b994-b84a1c159098`    |
| Full units                                                   | 810 passed / 33 files; exit 0                                                    | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/unit-b7ccf4c8-9e60-489f-bcd2-0fe39a0d17b5`         |
| Clean Production build                                       | PASS; fresh generated build state, Next 16.3.8 Turbopack; exit 0                 | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/build-e423fa0c-7b45-417e-a0bc-af65124b991a`        |
| Full local Production browser suite                          | 238 passed, zero retries/failures; exit 0                                        | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-94869445-9478-4adb-96df-a1182c252a8c`   |
| Connected Auth handlers with stateful provider mocks         | 55 passed; exit 0; no hosted integration claim                                   | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/connected-320bef38-7c79-43e3-beaf-035c859fa5cd`    |
| Development marketplace/detail/agency suite                  | 12 passed; eight widths and 200% text; exit 0                                    | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-32d48b43-5a63-4de2-b8b3-32be0a0e369b`  |
| Additional gallery/mobile screenshot accessibility capture   | 1 passed; same screenshot case extended; exit 0                                  | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/development-c84a30ac-8f7c-4fcd-92fb-42b20acf49a0`  |
| Original touch-focus repetitions                             | 10/10; URL, menu, focus and highlight assertions retained                        | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/touch-88a55842-92f7-4ef6-b52c-128fb6604132`        |
| Unmount / browser Back lifecycle repetitions                 | 10/10; detached-listener and remount checks retained                             | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/history-34c427b3-e1e1-42df-832f-dfeca8beb9d7`      |
| Original four-width history restoration repeated three times | 12/12; Back/Forward content, state, focus and motion                             | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/production-a12cbfe9-7feb-4072-b4cf-749391211c16`   |
| Scoped source formatting                                     | PASS; final document formatting recorded separately                              | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/format-check-400202d1-1f8f-40f5-8adc-6824f9f13309` |
| Exact-case local import closure                              | 223 source files / 643 local imports; zero errors                                | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/source-import-case-audit.json`                     |
| Protected / frozen / sealed preservation                     | 47 protected paths unchanged; frozen clean; both packets/archive intact          | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/final-preservation.json`                           |
| Local resource / paint / layout observations                 | No external requests; observed public CLS 0 and login about 0.002; not field CWV | `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/performance-delivery-sample.json`                  |

All reported final commands use the isolated source, not the dirty root checkout. Local Production means a local Next Production build, never a hosted deployment. Tests have no automatic retries.

## Evidence distinctions

1. Unit tests validate local pure contracts and mocked modules. Baseline was 743 tests from the complete published build-repair commit; prior broader dirty-worktree totals are historical and not the baseline for this copy.
2. Connected Auth tests exercise actual local Next HTTP handlers with an in-memory provider/Data API model, secure mock-cookie rotation and local canonical HTTPS tunneling. They do not prove hosted Supabase JWT/RLS, email or recovery behavior.
3. Auth UI browser tests can intercept application responses. They prove frontend states/accessibility, not real provider integration.
4. Public Production browser tests use the hard-disabled repository; populated offers exist only in actual Next development behind a Production rejection guard.
5. Metadata inspection, mock success and screenshot appearances are never reported as database security verification.

## Failures retained and investigated

- The first unit process overlapped the tail of dependency installation; its 743 passes were retained but rejected as the dependency-complete baseline. A serial post-install 743-test baseline passed.
- Baseline browsers: 194 passed, one early mobile menu interaction failed. A controlled JavaScript-held test proved the menu was enabled before its controller existed. Hydration readiness now gates the JavaScript-only action; native no-JavaScript browsing remains. Forty repeated diagnostic checks passed after correction. This does not claim a single exclusive cause for all prior historical intermittency.
- Destination axe found the visible Menu label missing from its accessible name. The accessible name now includes Menu; relevant exact-name selectors were updated, not the behavior assertions.
- New planner/200% text tests found actual date-input/grid and common-button intrinsic overflow. Minimum widths, flexible buttons and narrow date grids corrected it. Existing focus/history and reduced-motion assertions remain.
- New test fixture mistakes (mixed fixed/per-person rule input, ineligible empty price rules, test-only TypeScript unions and the forbidden variable name module) were corrected and failed receipts kept. Pricing and eligibility predicates were not relaxed.
- Development journeys exposed gallery/highlight controls clickable before hydration; they now wait for their controllers. Save's visible label and accessible name now agree. The development warning has its own landmark.
- Next 16.3.8 Webpack custom-server close resolved but left about 98 owned filesystem watchers alive on Windows. A test-only fs.watch scope closes only watchers created in that owned child; unit tests prove preexisting watchers survive, late watcher creation fails, and natural process exit is required. No forced exit 0 or arbitrary process killing hides teardown failures. Parent acknowledgements, port release and exit codes remain mandatory.
- Account feedback selectors are scoped to Auth busy feedback now that device-local planning adds another status region. Anonymous sign-out expectations reflect the explicitly approved safe UI removal; invalid/uncertain/loading-session logout and no-private-data assertions remain.
- Legacy full-form homepage tests must explicitly open the new all-preferences view; legacy scroll highlighting cannot treat the new /destinations route as a homepage section. Assertions still verify actual preference values, focus, tap dimensions and route/scroll active states.
- Remaining failures and their correction evidence: All retained run receipts are indexed in all-run-receipts-index-delivery.json. Broad Production passes progressed from 208/28 failures through 235/2 failures to 238/0 after diagnosed fixes; targeted 23/7 and 6/0 runs are retained. Streaming-footer CLS was independently diagnosed from node/rectangle entries and corrected; final observed public CLS was 0 in the measured window..

Failed receipts and the original root/frozen/sealed evidence were preserved. Legacy tests in the new V3 copy initially reused fixed screenshot filenames; some earlier V3 screenshot versions were overwritten and are not claimed recovered. The current 74 fixed-path files were checkpointed before reruns, and all screenshot writes now use per-test UUID-scoped paths. No missing ignored historical file is described as recovered. Sharp required Buffer input for some long Windows screenshot paths; those existing PNGs were never lost.

## Commands used

From the original workspace root: `node build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/checks.mjs MODE` for lint, typecheck, unit, build, touch and history. `node build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/final-check.mjs MODE` for production, development, connected and format-check. Browser filters/repetitions are recorded in retained logs; the final public/auth suite has zero retries. `final-sequence.mjs` runs lint/types/units/build/Production browsers serially and stops on any nonzero exit. The 12 extra history cases select the original four-width history-restoration test with repeat-each=3.

## Responsive/accessibility coverage

Normal and 200% root text at 320/375/390/430/768/1024/1440/1920 across eleven public screens plus development details, comparisons and agency profiles. Separate planner, Auth, focus, keyboard, axe, native menu/no-JavaScript, history, comparison scroll, image-fallback and mobile input-dock checks retain meaningful assertions. English/Nepali state preservation is exercised. Browser/device limitations remain as stated below.

## Network and privacy containment

Guarded Node sockets/DNS and owned numeric-loopback browser proxies block hosted services. Build tooling admits only a generated Turbopack worker's exact local IPC port. Connected HTTPS is a local test certificate/tunnel to owned ports, never disabled verification for a hosted service. Only inert test configuration exists in runners; real keys/passwords/JWTs are not read or printed. Connected logs are scanned for sensitive inert markers before display. New inquiry fields have no HTTP submit operation, and no-JavaScript fields are disabled. Private state is excluded from public share URLs and new storage is bounded/opt-in.

## Local performance and SEO

The local performance attachment records navigation, observed paint/layout shift and resource inventory on representative pages. The initial sample exposed about 0.415 CLS: the shared footer was visible beneath the short streaming fallback, then moved off-screen as content arrived. The public content wrapper now reserves at least one viewport, and a deterministic no-JavaScript fallback regression checks footer position. A follow-up sample observed 0 CLS on the four public pages and about 0.002 on login; before/after diagnostics are retained. It is unthrottled warm local Chromium, not field CWV, an INP result, mobile network measurement or a performance guarantee. Twelve local optimized photographs total about 3.5 MB before Next responsive encoding; lazy sizing is retained. Unicode font is local and not preloaded; Latin typography is preserved. Sitemap lists only sixteen public editorial URLs. No offer/review/rating structured data is fabricated.

## Preservation

All 47 protected Auth/transport/proxy/schema/pricing/availability/repository files match baseline hashes. The original planner enhancement module, package lockfile and official logo are unchanged. Frozen worktree remains clean at ad0eaced8b15e5edeb2ab175b98b283f93252da5; both sealed packets and archive match pinned hashes. The original root Git index is unchanged. Original historical root/frozen/sealed evidence was preserved. Some early V3 scratch screenshots were overwritten by legacy fixed paths; this loss is documented, not claimed recovered. Current 74 legacy images were checkpointed and future captures use fresh per-test paths.

Fresh task evidence: `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a`; browser originals: `test-results/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/site/test-results/test-infrastructure-*`. Output directories are validated, unique and disjoint from frozen/sealed trees. Historical five broad-worktree formatting failures remain historical; scoped V3 formatting is reported separately.

## Remaining boundaries

- Live package inventory, current availability, agency/profile publishing, reviews, inquiry delivery and account synchronization remain unavailable. Production never presents the synthetic development offers as real.
- Package/agency-name search needs an authoritative live index. Current autocomplete resolves sourced destination/attraction aliases; it does not pretend to search unavailable offers.
- Common EN/NP UI is implemented, with explicit readable English fallback. Long editorial destination articles and some explanatory/dynamic copy still require complete Nepali translation and native editorial review.
- The map-ready interface opens attributed external place searches. Embedded route previews require reliable geographic/routing data; no distances, times or coordinates were invented.
- Dark mode is intentionally deferred to avoid a partial theme and unverified brand/photo contrast.
- Missing structured accommodation/transport/meals/guide, cancellation and cost data are identified explicitly. No fabricated budget estimates, fees, licensed-agency claims, ratings or guarantees.
- Without JavaScript, streaming public content may remain in its loading fallback; an explicit notice is shown and private draft controls stay disabled. Auth no-JavaScript security boundaries remain.
- Physical devices, actual screen-reader user testing, field Core Web Vitals and real hosted Auth/JWT/RLS/email/session behavior remain unverified.
- A native itinerary handoff can preserve supported canonical preferences; optional brief-only custom notes are not encoded in shareable URLs. Device-local plans require explicit saving and are not account records.

Decision: GO for separate local source review/commit preparation with documented limitations; no staging/commit is authorized by this result. **Deployment NO-GO.**

Final document/source formatting also passed after report generation: `build/ghumne-v3-66855e58-d99c-4f6b-84ca-aad1f6a8ed9a/format-check-215dbae3-fedd-4634-8cc1-ef3d68f718f9/receipt.json`. Final inventory checks are in `final-local-handoff.json` in the same task evidence directory.
