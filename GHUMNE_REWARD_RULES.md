# Ghumne Points and mystery reward rules — V4.1

All current GP is a **device-local demonstration**, with no cash value, transfer, account authority, redemption, guaranteed prize or partner entitlement.

## Challenge rules

- Daily: exactly three questions, four choices each, five seconds per question, up to fifteen seconds total answer time. One scoring attempt per Asia/Kathmandu calendar day. Scores 3/3 → 2 GP; 2/3 → 1 GP; 0–1/3 → 0 GP.
- Monthly Grand Challenge: exactly ten questions, ten seconds each, one scoring attempt per Asia/Kathmandu calendar month. Scores 10/9/8/7/6 correct → 5/4/3/2/1 GP; five or fewer → 0 GP. There is no weekly challenge or weekly reward interface.
- No backtracking or changing submitted answers. Deadline expiry records unanswered questions as incorrect. Refresh/backgrounding does not reset an absolute deadline; period midnight caps eligibility. Untimed practice creates no points entry.
- A completed attempt derives one stable event identity, `v41:<kind>:<period>`. The store rejects duplicate periods/IDs and does not persist a separate editable balance. Web Locks coordinate cooperating local tabs; storage remains mutable and resettable, never secure reward enforcement.

## Three-calendar-month seasons

The configurable schedule currently uses January–March, April–June, July–September and October–December, all in Asia/Kathmandu. Only entries belonging to the season contribute to its balance. Lifetime GP and previous season results derive from retained records and are not erased at rollover. Previous V4 five-question storage is preserved under its old key and is not silently converted into V4.1 scoring.

Maximum daily GP: 2. Maximum monthly GP: 5. A 30-day month permits 65 GP. Ninety days plus three monthly challenges permits 195 GP. Actual calendar quarters vary: 90/91/92 days allow 195/197/199 GP. Seasons display actual dates, days, days remaining and maximum rather than implying every quarter is exactly ninety days.

## Approved mystery thresholds

| Season GP     | Highest demonstration qualification |
| ------------- | ----------------------------------- |
| Below 150     | None                                |
| 150–164       | Level 1                             |
| 165–179       | Level 2                             |
| 180 and above | Level 3                             |

Default commercial policy: **highest eligible level only, not cumulative awards**. Thresholds/schedule/highest-only policy are versioned application configuration and must be reviewed before commercial activation. Current qualification labels mean a local demonstration threshold was reached; no physical gift, voucher, stock, dispatch date or guaranteed prize is represented. Reward details, partner availability, inventory, terms, eligibility and fulfillment require separate approval.

Perfect daily/monthly results can display a dismissible bottom sheet. Closing it changes only presentation, never an attempt or balance. Motion is brief and disabled for reduced motion; no sound is played. Session-local dismissal prevents reopening a closed sheet on refresh.

## Ranking and privacy

Public rankings remain empty until an authorized service is connected. Future public projection contains rank, GP and period only; private own-rank lookup must be account-authorized. No names, nicknames, avatars, contacts or public account identifiers. Competition ranking assigns equal scores equal places and skips subsequent places: 1, 2, 2, 4. Development previews show clearly labeled synthetic totals without participants; they are unavailable in Production.

## Required before activation

Server-only questions/answers and deadlines; signed-in eligibility; transactional immutable ledger; unique attempt/event keys; replay/idempotency enforcement; rate/abuse protection; correct season attribution; auditable corrections; secure season settlement; account-private balances and own-rank results; authorized fulfillment and published terms. Local storage and local clock checks prove none of these hosted guarantees.
