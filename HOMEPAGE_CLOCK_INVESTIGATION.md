# Homepage clock/highlight investigation

Reviewed 2026-11-01–2026-11-02 for Frontend Turn 2C. No homepage source, styles, planning logic or existing homepage test was modified.

## Finding

The confirmed cause of the retained Turn 2B assertion failure is a **strict selector observing a hidden React streaming buffer**, rather than two visible, persistent trip planners. The trigger is timing-sensitive streaming; fake-clock influence is consistent with the scheduling code but is not proven to be the sole trigger.

- The failure snapshot contains one visible planner with `data-planning-highlighted="true"` and another unhighlighted planner under **`<div id="S:0" hidden>`**. The original locator, `page.locator('[data-finder-panel]')`, includes both. Playwright fails strict resolution before it can assess the expected highlight. The visible planner had already responded correctly.
- The installed React server implementation queues streamed replacements through `$RC`/`$RV`, using `requestAnimationFrame` and timers. See `node_modules/next/dist/compiled/react-dom/cjs/react-dom-server.node.production.js`. Those are among the APIs controlled by the test's `page.clock.install()` before navigation. Hidden streamed markup can coexist briefly with visible content before replacement is drained.
- The existing homepage renders one `TripFinder`; its enhancement scopes its DOM queries to its own homepage instance. No second planner is explicitly rendered by application source.
- **The original unmodified test passed three isolated repetitions** against the existing Production build before Turn 2C implementation. Eight local A/B runs (two each: clock before navigation, clock with stream drain, clock after settled hydration, real clock) found one settled planner, correct activation, and no runtime errors. All six clock-based A/B runs also passed the original 700ms/repeated-activation/501ms timing assertions.

The exact scheduling race did not reproduce in these isolated runs; it remains intermittent. The trace establishes why the prior assertion failed, but does not prove that every possible hydration defect is absent. No persistent duplicate visible planner or broken highlight behavior was found. Do not call the earlier failed runs passes.

## Proposed separate fix, not applied

Approval is needed to modify `src/tests/e2e/homepage.spec.ts:413`, which is outside the approved comparison scope:

1. Navigate and await one settled planner before installing the simulated clock.
2. Use a visible-planner locator and assert there is **exactly one visible instance** before and after activation. Apply the same visible scope to the finder heading. Do not use `.first()`, remove strictness, add arbitrary sleeps or increase timeouts to hide genuine duplicates.
3. Retain the highlight, focus and original 700/501ms non-restart assertions.
4. Add a targeted streaming-timing regression that distinguishes hidden React buffers from duplicate visible application instances; run it alongside the original homepage suite repeatedly.

No application change is currently justified by this evidence. If settled visible duplicates or a reproducible real-clock defect are found, investigate those independently before proposing a homepage fix.

## Local evidence

- Preserved prior failures: `test-results/marketplace-turn2b/homepage-{initial,final}-failure/trace.zip`.
- Parsed trace metadata: `test-results/marketplace-turn2c/retained-trace-analysis.json` (one visible highlighted planner, one under hidden `S:0`).
- A/B diagnostic and results: `test-results/marketplace-turn2c/investigate-homepage.mjs`, `homepage-investigation.json`.
- Original test reproduction command: `npm run test:home -- --grep "repeated planning activation" --repeat-each=3` — **3/3 passed**.

All requests were limited to localhost with external browser traffic blocked. No hosted Auth, SQL, deployment or settings operation occurred.

## Separate touch-focus failure found during final regression

The final unchanged full homepage suite passed **24/25**. The original clock/highlight test **passed** in that run. A different test, `homepage.spec.ts:507`, failed: the touch menu closed, but `#finder-title` was not focused. Three isolated repetitions of this unchanged touch test produced **2 passes and 1 failure**, confirming intermittent behavior rather than resolving it through retries.

The touch trace initially contains an unhighlighted planner in a hidden `S:0` buffer and later one visible, unhighlighted planner. Its final failure is **not** the original duplicate-selector exception. A cold-load/hydration or touch-focus interaction is a hypothesis; the exact cause is not established, and a genuine application focus defect has not been ruled out. Do not dismiss this as a selector-only problem or claim the homepage suite is fully green.

Relevant source, reviewed without changes: `src/components/layout/site-navigation.tsx` (menu close/touch handling), `src/components/home/home-enhancements.tsx` (capture-phase planning handler, heading focus and enhancement setup), and the unchanged test. A separate approved follow-up should instrument the cold/deferred-hydration touch path, establish event/effect/focus ordering, then implement the smallest necessary fix with a cold-load regression. It must preserve menu dismissal, heading focus and highlight; simply adding sleeps or weakening the focus assertion is inappropriate.

Preserved evidence: `test-results/marketplace-turn2c/homepage-touch-failure/trace.zip` (full suite), `homepage-touch-reproduction-failure/trace.zip` (isolated failure), and `touch-trace-analysis.json`. No homepage/navigation fix was made as part of Turn 2C.
