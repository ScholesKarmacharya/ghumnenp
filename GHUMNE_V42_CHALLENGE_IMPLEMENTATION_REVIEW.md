# V4.2 Challenge implementation review

Local-only implementation in the original GhumneAd application, accessible on **http://localhost:3000**. No separate application is required. No hosted operations, Git writes, emails or deployment.

## Version boundary and preserved history

V4.2 eligible scoring and rewards activate **1 January 2027, 00:00 Asia/Kathmandu**. The current quarter retains V4.1’s three-question/two-GP daily policy and original reward levels. An announcement links to five-question untimed practice now. A development-only `/ui-preview/v42` route demonstrates the upcoming dashboard, quizzes, rewards and anonymous ranking fixtures with separate preview storage.

V4.1’s model and question bank remain unchanged. `ghumne.challenge.v41` and the earlier `ghumne.challenge.v1` are not migrated, erased or rescored. Completed V4.2 records pin scoring/bank versions and stored awards in `ghumne.challenge.v42`. Pending V4.1 attempts can finish their original timeout settlement under their original rules; development previews do not settle them. Account’s device-local summary combines the versions with correct denominators. Auth identity/session security is unchanged.

## Implemented behavior

- Five daily questions, five seconds each, at most 25 answering seconds; 5/4/3 correct earn 3/2/1 GP. Monthly ten questions at ten seconds, 10–6 correct earn 5–1 GP. Exact daily/monthly difficulty distributions.
- Same deterministic set and answer order for each period; balanced positions. Monthly facts are reserved for the whole season and excluded from daily selection. Smaller daily pools repeat after exhaustion, disclosed in the UI.
- Automatic timeout advancement, missing answers incorrect, stale-index rejection, duplicate period/ID checks, serialized cooperating-tab local writes, refresh/background/period-bound settlement. Storage corruption fails closed without automatic overwrite.
- Unlimited untimed five-question practice, zero GP. Starting and replaying practice does not create a scoring attempt. Practice uses a separate in-memory answer state.
- Photo/clue/landmark/coordinate-map/true-false monthly variety. True/false uses two options with explicit user approval; daily questions retain four. Existing licensed Phewa media is decoded before the start control becomes available. Failure prepares a text alternative before the timer. Point diagrams show coordinates, not fabricated boundaries.
- Premium branded dashboard with daily priority, current points, monthly status, streak, season progress, practice, ranking entry and versioned history.
- Calendar quarter maximum `days × 3 + 15`; 90/91/92 days yield 285/288/291 GP. Highest-only Reward Tier 3/2/1 thresholds: 230/255/275. Mystery boxes remain commercially unapproved with no redemption.
- Perfect daily/monthly modal bottom sheet, brand confetti, reduced-motion behavior, updated local season points and Continue. Other scores receive proportionate feedback. Review includes every answer, correct answer, explanation and citation, plus supported discovery links.
- Public seasonal/monthly ranking selectors with honest empty state and unavailable own position. Anonymous numerical fixtures are restricted to the development preview route.

## Homepage investigation

The reduced-motion helper had a sampling race: it validated animations before a frame, then returned a fresh unvalidated count after its final frame. Sampling now occurs after each frame, applying the same duration/delay/infinite checks and returning the atomic validated idle result. The zero-count assertion and strict motion budget remain. Negative regressions deliberately introduce prohibited animations to prove they still fail.

The dock diagnostic reproduced 1 failure in 15 runs **before typing began**. Evidence showed the server-rendered menu disabled and no dock: hydration had not committed. Older evidence also included a failure to hide after focusing. The regression now verifies controller readiness before exercising mounted focus listeners; all original visibility, focus and 44px assertions remain. The dock's existing listener setup and initial native-focus reconciliation now run in a **layout effect**, closing the pre-paint listener-installation window. A new regression holds JavaScript, focuses the native SSR input, then releases hydration and verifies focus is preserved and the mounted dock stays hidden. This is a lifecycle change only; homepage design, planner handoff and navigation behavior are preserved. The historical failures are not all conclusively attributable to one cause. Final repetition results belong in the QA report.

## Final visual and route refinements

The active question hands off scroll/focus only when the question commits, not on clock ticks. The site's existing 7rem scroll padding already accommodates its sticky header; adding a second 6rem question-panel scroll margin placed the final monthly answer behind the mobile dock at 320px. The duplicate local margin was removed. Photo framing is compact, credits remain readable and linked, and a separate viewport screenshot and strict answer-button bounds check complement full-page captures. Enlarged text can scroll normally; it is never reduced to force a fit.

The development scenario was moved from the public route group to the existing development group. The public group's loading boundary streamed a soft 404 (HTTP 200) before the production guard resolved. The development group permits a true 404 without changing the public layout, production fixture policy or Auth routes.

## Concurrent checkout changes

Separate V5 changes appeared in this working tree during validation. They were preserved and are not claimed as V4.2 features. They include journal/wrapped links in the Passport UI, notifications in the header and new V5 routes/components/tests. A four-error TypeScript inference conflict in the concurrent split utility required only `new Map<string, number>(...)`; its emitted JavaScript AST matches the captured pre-correction AST exactly. Concurrent formatting was retained. The manifest records this compatibility-only annotation separately from the V4.2 payload.

The initial validation was interrupted when another build replaced shared `.next` output. Those failures and the subsequently resolved V5 notification-test failure remain in the QA ledger. No other process or unrelated source was deleted or reverted. Protected Auth/SQL/model/assets and frozen/sealed releases are checked separately from the concurrent Passport UI link change.

## Implementation boundaries

149 questions are source-reviewed, leaving 951 of the requested target unfinished. Daily pool repetition, editorial difficulty, limited photographs, a public answer bank, local reset/clock tampering, missing server authority and unapproved reward availability are explicit limitations. See the bank and backend reports. No weekly challenge, booking, payment, reward redemption, real ranking service or live agency behavior was introduced.

Final changed-file hashes, tests, screenshots and preservation findings are recorded separately in `GHUMNE_V42_CHANGE_MANIFEST.json` and `GHUMNE_V42_QA_REPORT.md`. Passing local demonstrations must not be represented as hosted security validation.
