# V4.2 future backend requirements

No backend, SQL, Supabase, Auth, email or hosted configuration was changed. Existing migration 001 and pending 002–009 are unaffected. The public frontend answer bank, clocks, storage and local GP are resettable demonstrations. They provide no anti-cheating guarantee, reward entitlement or authoritative ranking.

Future integration must preserve the existing architecture, review migration dependencies separately and require explicit hosted-write approval.

1. Bind attempts to server-verified identity; ignore browser roles, local balances and submitted correctness claims. Enforce a unique identity/kind/Nepal-period constraint transactionally across devices.
2. Select and pin reviewed bank/scoring versions on the server. Reserve monthly facts for the quarter, enforce the exact difficulty mix, and keep the correct answers out of public attempt DTOs. Prepare licensed media before starting a timed attempt.
3. Issue server deadlines and period expiry; validate each ordered answer once. Settle timeouts and abandoned attempts on the server. Resolve answer/timeout races with a transaction and idempotency key, never by trusting browser timestamps.
4. Award GP atomically with settlement and a unique ledger reference. Reject replay and duplicate awards. Preserve original stored awards and rule versions through bank and season changes. Never recalculate earlier seasons under V4.2.
5. Synchronize active/complete/expired attempt state across devices. Define interrupted-network and uncertain-result recovery; query status before retrying a mutation.
6. Derive seasonal and monthly rankings from the trusted ledger, with deterministic tie rules. Expose rank/GP/period and own position, without public email, unnecessary personal data or localStorage-derived competitors.
7. Configure quarter lengths, version activation and milestone thresholds. Validate highest-only tier eligibility server-side. Reward pools need approved quantities, sponsor authorization, expiry, inventory reservation, audit trail and commercial terms. Null quantities mean unknown, not unlimited stock. No redemption, vouchers or payments are implemented.
8. Apply account/tenant authorization, transactional concurrency, query indexes, rate limits and abuse signals. Investigate implausible answer timing, replay and synchronized patterns proportionately. Redact tokens/private answers from operational logs. Do not penalize accessibility accommodations without a reviewed policy.
9. Separate public learning mode from any real competition bank. Public explanations and photo credits can reveal answers; licensing must remain intact. Independent content and difficulty review are prerequisites for a fair competitive launch.
10. Test actual signed JWT and HTTP permissions, cross-user/agency isolation, lock contention, unique awards, server clock boundaries, stale bank versions, lost responses and reward exhaustion in an explicitly approved environment.

`ChallengeAuthorityV42` and `RewardPoolV42` are TypeScript ports only, not deployed endpoints or new database contracts. Existing SQL fixtures do not prove these future runtime behaviors. Real Auth/API tests, restore testing, migration approvals, reward funding/legal decisions and deployment approval remain separate gates. Deployment remains **NO-GO**.
