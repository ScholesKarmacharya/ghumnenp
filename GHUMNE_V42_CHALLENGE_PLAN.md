# Ghumne V4.2 Challenge plan

Local implementation only, in the original GhumneAd application on localhost:3000. Baseline: `build/ghumne-v42-3358ecc0-55d6-484d-9683-48f31c4102e2/baseline.json`. No hosted operations or Git writes.

- Activate five-question scoring and 230/255/275 reward tiers on **2027-01-01, 00:00 Asia/Kathmandu**, the next quarter boundary. Preserve V4.1 attempts, bank, answer order and point calculations. Separate versioned storage; never migrate or erase legacy records implicitly.
- Before activation, eligible daily/monthly runs retain V4.1 rules. Unlimited five-question untimed practice awards zero GP. A development-only, explicitly simulated January scenario permits local V4.2 testing without changing the machine clock or current-season balance.
- Daily: 1 easy, 2 medium, 1 hard, 1 expert; 5 seconds each; scoring 0/0/0/1/2/3. Monthly: 1/2/3/4 difficulty distribution, 10 seconds each, scoring max(0, correct−5). Explicit period-bound deadlines and atomic local updates.
- Reserve three disjoint monthly sets each season; daily selection excludes their entire union. Smaller daily pools rotate after exhaustion; disclose repetition rather than implying a 1,100-question bank exists.
- Expand only independently supported facts, retaining citations and locators. Report actual count and target shortfalls. Difficulty labels are editorial, not psychometrically validated. No duplicate/reversed-fact padding.
- Reuse reviewed local photography, decode before any timed attempt, and provide a text-clue fallback before starting if decoding fails. Original coordinate diagrams use UNESCO reference points without inventing boundaries. The user approved two options for monthly true/false; all other questions retain four.
- New dashboard, quiz, review, anonymous ranking empty state and highest-only mystery tiers. Rewards remain unapproved and nonredeemable. Future authority interfaces contain no implementation or alternate schema.
- Fix the observed homepage reduced-motion sampling race and investigate dock focus event lifecycle without changing its design or weakening assertions.
- Run offline units, connected Auth mocks, original-app browser tests, Production fixture exclusion, accessibility, responsive/enlarged text, touch focus, typecheck, lint, scoped formatting and build. Preserve all old evidence and releases.

Not completion evidence: this file records the plan. Final QA must distinguish executed tests, source review, local demonstrations and unverified hosted behavior.
