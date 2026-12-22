# V4.2 QA report

Local evidence root: `build/ghumne-v42-3358ecc0-55d6-484d-9683-48f31c4102e2`. Original application: localhost:3000. Node/browser wrappers block hosted traffic and strip private environment inputs. Inert Auth configuration is used only by offline checks.

## Current checks

The final broad browser run is in progress. The table records completed checks only; it is not a claim that hosted behavior or the requested 1,100-question content target is complete.

All paths below are relative to the local evidence root above.

| Check | Actual result | Receipt directory |
| --- | --- | --- |
| Full units, including concurrent V5 tests | 1,351 passed; exit 0 | `unit-492ea568-ba13-442e-8cbc-78680ebcfef0` |
| Strict TypeScript | PASS; next typegen and tsc, exit 0 | `typecheck-8df17682-6d64-46c8-8dfe-ce282a7fe5b7` |
| ESLint | PASS; zero warnings, exit 0 | `lint-a46fceab-7730-4dc2-b771-62ab67c4c1dd` |
| Production build, original checkout | PASS; 51 pages including preserved concurrent routes, exit 0 | `build-f5065b09-d6d2-4c0a-a530-d92d26d3df78` |
| Final 320px daily/monthly flow and true Production preview exclusion | 2 passed; exit 0 | `production-a8abc425-2465-4ec7-9ea8-1ece5da04730` |
| Final connected Auth mocks through actual HTTP handlers | 55 passed; exit 0 | `connected-c638a774-df24-4f0c-b751-54c94d796467` |
| Earlier development V4.2 suite | 22 passed; exit 0, before final visual/scroll refinements | `localhost-test-receipt.json` and retained timestamped logs |
| Earlier broad Production suite | 320 passed, 1 failed; exit 1, before the true-404 correction | `production-e7d0c60c-5dc6-4ac2-b824-333eb12d8915` |
| Earlier connected Auth mocks through actual handlers | 55 passed; exit 0, before final presentation-only changes | `connected-7f0af7b7-6cf7-4be1-b202-d7399a755166` |

Build ID: `iD5-u18Ap2ZYSBpgZ4z5l`. `final-runtime-inputs-2.json` hashes 313 runtime/config/asset inputs. The first input pin and all older builds remain preserved and are explicitly superseded. Final reporting must check for drift from the second pin.

## Coverage

- Every daily and monthly score; exact difficulty mixes; disjoint monthly sets and daily/monthly facts across quarter boundaries; Nepal midnight/month/season boundaries; calendar season maxima; reward edges and highest-only tiers.
- Timeouts, refresh/background settlement, stale answer index and duplicate submission, malformed local records, preserved V4.1 awards, separate preview storage and unlimited zero-GP practice.
- Photo decoding before the timer, decode failure fallback, source/option metadata, true/false's approved two options, coordinate diagrams, full answer review and perfect/non-perfect outcomes.
- Four responsive widths (320/375/768/1440), 200% text, keyboard focus, minimum targets, horizontal overflow and Axe checks. Strict answer-button bounds checks additionally prevent the mobile dock from covering choices at the standard test size. Enlarged text is allowed to scroll.
- Existing public/Auth/marketplace/Passport/Together regressions run with inert configuration and hosted HTTP blocked. Connected Auth mocks exercise actual HTTP handlers against a local provider model; browser Auth tests also contain response-interception cases. Neither proves hosted Supabase behavior.

## Failure and correction ledger

1. A paused fake scheduler initially prevented Next.js rendering. Tests now fix the date without pausing rendering timers.
2. The monthly page initially imported V4.1 directly; it now imports the existing version-aware wrapper.
3. Visible answer letters conflicted with accessible answer names. The redundant letters were removed while keeping the full answer text. A status selector was scoped to main content to avoid Next's route announcer. The two-tab test now holds a real Web Lock before simultaneous starts rather than clicking a locator detached by a legitimate storage update.
4. An early media unit test exposed callback index arguments leaking into the injected loader; an explicit one-argument adapter fixes it. No assertion was removed.
5. Initial dock repetition: 14 passed, 1 failed before typing. The server-rendered menu was still disabled and the dock absent. Controller readiness is now explicit, focus listeners install/reconcile in a layout effect, and native input focus before hydration has its own regression. Older failures are not all attributed to this one trace.
6. Reduced-motion polling validated one frame then returned a fresh unvalidated animation count. It now returns the atomic validated idle sample. The zero-count, duration, delay and infinite-animation assertions remain; negative animation tests prove violations are still rejected.
7. The public loading boundary produced HTTP 200 before a streamed preview not-found response. The preview moved to the existing development group. A targeted subsequent run verified HTTP 404.
8. Monthly choices at 320px extended under the dock: 7rem global scroll padding plus a redundant 6rem panel margin. The duplicate margin was removed. The final targeted run passed strict bounds both before and after screenshots.
9. Concurrent V5 builds replaced `.next` files mid-run, producing missing manifests/500s. Those runs remain failed evidence. A V5 notification test also temporarily failed (1,350/1,351); the later complete run passed 1,351/1,351 without a V4.2 change to that behavior. A type-only Map annotation resolved four concurrent V5 inference errors; JavaScript AST equivalence is recorded separately.
10. One build failed with native V8 allocation exhaustion. A later serial build succeeded. Stale generated development route types after the route move were archived to a checked task path, not deleted or ignored by weakening TypeScript.

## Separate checkout issues

The final broad browser run has exposed two failures outside the V4.2 implementation:

- `auth-integration-fixes.spec.ts`: public Account navigation overflows at 320px/200% text with the concurrent notification/header changes present. The earlier broad run before those changes passed this test. Preserve the assertion; a separately reviewed header layout correction is required.
- `auth-signup.spec.ts`: the conditional Check your email status did not receive focus. The unchanged form schedules focus in `requestAnimationFrame` immediately after `setView`, rather than a committed-view lifecycle hook. A rendering-order race is a plausible cause, not a proven new V4.2 regression. No Auth runtime or test was altered. Preserve the focus assertion and reproduce/fix within an approved Auth scope.

The concurrent `src/components/v5/travel-journal.tsx` was edited after the pinned build. Its exact tested/current hashes are reported by the change manifest. V4.2's own runtime inputs must still match the tested pin. A passing built snapshot must not be represented as an independently validated current V5 checkout or a release candidate.

The broad and repetition runners overlapped. Installed Playwright 1.63.0's focus matcher checks both the active element and `ownerDocument.hasFocus()`. A Windows browser-focus interaction is therefore a hypothesis for the intermittent inactive-focus results; it is not established merely by a later pass. Separate serial wrappers import the original tests unchanged and attach active-element/document-focus/visibility metadata. Their results must be recorded alongside, rather than replace, the concurrent runs.

Responsive quiz bounds were checked at 900px viewport height; enlarged-text cases use 1000px height and may scroll. These checks and automated Axe scans are not exhaustive physical-device, short-landscape, screen-reader or timed-interaction accommodation validation.

## Preservation and limits

The 599-file original snapshot is preserved. Of 171 protected baseline paths, 170 remain unchanged; the one observed change is concurrent V5 journal/wrapped links in `passport-personal-ui.tsx`, not a V4.2 Passport model change. Auth, SQL, pricing, public assets, the 77-district registry, V4.1 bank/model, frozen clean commit and sealed packets/archive are checked independently. The final preservation receipt records actual results.

All runs use fresh scoped output directories. No existing evidence was deleted. No lost historical ignored artifacts are claimed recovered. Generated caches and mutable latest-run pointers are not immutable evidence.

No hosted security, real Auth, email, database, reward or ranking validation has run. Device-local GP is resettable and not authoritative. The actual bank is 149/1,100; difficulty calibration, translation, remaining content, wider licensed media, real rankings and commercially approved rewards remain unfinished. Deployment remains **NO-GO**.
