# Ghumne V4.1 Challenge implementation

Local learning demonstrations in the original application. GP has no cash value, transferability, account authority or redemption. Public rankings remain unavailable. No hosted competition or reward system is implemented.

## Active routes and rules

`/challenge` introduces the daily **3 questions × 5 seconds** format and its **2/1/0/0 GP** scores for 3/2/1/0 correct. `/challenge/play` resumes one persisted daily attempt; `/challenge/result` shows explanations and points. `/challenge/play?practice=1` is untimed and earns nothing. `/challenge/monthly` provides **10 questions × 10 seconds**, with 10–6 correct earning 5–1 GP and five or fewer earning zero. There is no weekly interface.

The typed model uses absolute deadlines, immutable submitted answer positions and a unique attempt per Nepal day/month. Late answers become timeouts; backgrounding, refresh and returning to an abandoned attempt catch up from deadlines. Period midnight caps attempts. Repeated clicks are fenced and cooperating tabs serialize writes with Web Locks. Local state is bounded, schema-validated and rejects duplicate periods/IDs. These controls do not prevent deliberate storage/clock manipulation.

The active component exports now use `challenge-v41.tsx`; the earlier V4 five-question model/question files remain unchanged for legacy tests and historical compatibility but are not imported by the active application graph. Earlier `ghumne.challenge.v1` bytes are neither deleted nor rescored. V4.1 uses `ghumne.challenge.v41` with record version 2. Lifetime totals explicitly mean retained V4.1 demonstration records, not a migration of old balances.

## Points, seasons and rewards

`/challenge/rewards` derives a typed ledger from completed attempts, with stable IDs `v41:<kind>:<period>`, date, reason, correct count and earned GP. A separately mutable balance is not persisted. History retains daily/monthly performance, participation streak and previous season summaries. Participation streak measures completed daily participation, including zero-score attempts.

Seasons cover January–March, April–June, July–September and October–December in Asia/Kathmandu. Dates, actual calendar days, days remaining and maximum GP are displayed. Ninety/91/92-day quarters permit 195/197/199 GP. At rollover the new season balance derives from its own entries; lifetime/history remain. Highest-only milestone qualification is 150/165/180 GP, with no cumulative prize promise. Gift imagery is abstract; inventory, products, vouchers and fulfillment are not fabricated.

Perfect daily/monthly results open a dismissible native-dialog bottom sheet. Daily 3/3 shows +2 GP; monthly 10/10 shows +5. Brief brand-color motion is disabled for reduced motion; no sound is played. Closing changes presentation only, not score. Result focus is restored after dismissal. No celebration appears for a non-perfect score.

`/challenge/leaderboard` exposes only the honest unavailable ranking state and monthly/seasonal views. Future ranking projection is rank/GP/period only; ties use competition ranking (1, 2, 2, 4). No names, nicknames, photos or account identifiers are shown. Synthetic totals and reward-boundary controls exist only in development `/ui-preview/v41`, with explicit confirmation before replacing a current local attempt. They do not authorize real points.

## Content and integration

The source-reviewed public learning subset contains **90 English questions**, leaving **1,010** of the 1,100 target. Each has provenance, version, review status, four choices, answer and explanation. Validation catches structural and duplicate-fact errors. Daily selection covers 30 three-question sets; monthly covers nine ten-question sets before cycling. Daily/monthly pools can overlap. The bank is district-heavy and has not received independent/native-language editorial approval. See `GHUMNE_QUIZ_CONTENT_REVIEW.md` for source evidence and category gaps.

Answers are downloadable because this is labeled learning content, never the real Production question bank. Future scoring must hold answers/deadlines on the server and expose question-only DTOs. Actual reward eligibility cannot rely on these client records.

The existing account overview now includes Passport counts/latest stamp, current-season GP, highest milestone and monthly status. Discover and Together summaries remain. Auth identity, session handling, self-owned profile access and hosted configuration were not changed by this implementation.

## Boundaries

Native language coverage, licensed map-identification content, all 1,100 reviewed questions, real sessions/JWT/RLS tests, account sync, server settlement and rewards remain pending. `GHUMNE_V41_QA_REPORT.md` records actual local checks; mocks do not verify hosted behavior. Deployment remains **NO-GO**.
