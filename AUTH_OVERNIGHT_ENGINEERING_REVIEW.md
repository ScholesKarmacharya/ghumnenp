# Overnight authentication engineering review

4 November 2026 Nepal time. **All five authorized phases completed. Local simulation PASS; official candidate not created; real hosted security unverified; deployment NO-GO.**

## Phase outcomes

| Phase                            | Outcome                                                                                                    | Evidence                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1 — history restoration          | PASS after reproducing and diagnosing original and intermediate failures                                   | `AUTH_HISTORY_RESTORATION_REVIEW.md`                        |
| 2 — fresh isolated simulation    | PASS, every required local gate                                                                            | `AUTH_RELEASE_SIMULATION_REVIEW.md`                         |
| 3 — security/readiness           | Read-only review complete; no newly confirmed local Critical finding, High hosted/operational gates remain | `AUTH_PRODUCTION_READINESS_REVIEW.md`                       |
| 4 — official candidate           | Plan complete; **no candidate creation**                                                                   | `AUTH_OFFICIAL_CANDIDATE_PLAN.md`                           |
| 5 — hosted validation/deployment | Both plans complete; **no hosted operations**                                                              | `AUTH_HOSTED_VALIDATION_PLAN.md`, `AUTH_DEPLOYMENT_PLAN.md` |

## Root cause and exact runtime changes

Early mobile planner activation can precede the homepage layout effect. Navigation then used `location.hash`, which created a null-state fragment entry. On browser Back from packages, installed Next 16.3.8 ignores null popstate state: the URL returns home but marketplace content remains mounted. Instrumentation captured this sequence without changing the original assertion.

1. `src/components/layout/site-navigation.tsx` now saves the current opaque history state, retains the native fragment focus/scroll behavior, and immediately restores that state onto the new entry using replaceState.
2. `src/components/home/home-enhancements.tsx` passes current opaque history state for normal fragment pushState as well, including before the router's passive history patch mounts.

There are no delays, retries, focus loops, fabricated Next state, full reloads, route redesign or changes to visual classes. Existing planner/menu lifecycle, keyboard, reduced-motion, neutral Account and marketplace behavior are retained.

The first pushState-only fallback revision passed history but failed the rapid early-focus case (15/16 navigation passes, exit 1). That failure was preserved and diagnosed: plain history mutation omitted native fragment focus. The final revision retains that behavior. The original old-source history failure (exit 1) and older C3.3 trace remain retained; no blind retry or weakened assertion was used.

## Exact authored files

| Category                                 | Paths                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime — only approved two              | `src/components/home/home-enhancements.tsx`; `src/components/layout/site-navigation.tsx`                                                                                               |
| Related regression test                  | `src/tests/e2e/homepage-focus.spec.ts`                                                                                                                                                 |
| Test infrastructure                      | `playwright.auth-offline.config.ts`; `scripts/prepare-auth-offline-simulation.mjs`; `scripts/run-auth-offline-simulation.mjs`; `scripts/lib/offline-verification-input.mjs`            |
| Reviewed pins                            | `AUTH_RELEASE_CANDIDATE_MANIFEST.json`; `AUTH_RELEASE_OFFLINE_VERIFICATION_MANIFEST.json`                                                                                              |
| New reports/plans                        | `AUTH_HISTORY_RESTORATION_REVIEW.md`; `AUTH_PRODUCTION_READINESS_REVIEW.md`; `AUTH_OFFICIAL_CANDIDATE_PLAN.md`; `AUTH_HOSTED_VALIDATION_PLAN.md`; `AUTH_DEPLOYMENT_PLAN.md`; this file |
| Updated historical/current documentation | `AUTH_RELEASE_SIMULATION_REVIEW.md`; `AUTH_RELEASE_FINAL_PREPARATION_REVIEW.md`; `PROGRESS.md`                                                                                         |

This is **18 authored paths**, excluding fresh ignored receipts/dependency copies/build/test artifacts. Auth implementation, pricing/marketplace implementation, all SQL, package dependencies/lockfile, hosted settings and frozen release were not edited. No Git index change.

## Source integrity

| Manifest                     | Count | Final SHA-256                                                      |
| ---------------------------- | ----- | ------------------------------------------------------------------ |
| Application build inputs     | 137   | `5f59bad2fbf3d6834379d199e084da3ccd34a94b5c872e8cfec3ebbdfb06a6e2` |
| Separate verification packet | 136   | `253809736757a8765139455b4b86f294b7c3bbfc4267fc81e621a0ec5a67bd43` |

No input paths were added or removed. Runtime source hashes are `e4e7cd142e11a8f0f97180e9254ace234e669e123f9da29d17495d273f7f722b` for home-enhancements and `5a036777ec9a83fb5df5c177b76664d9420a778e494d642f0a7556dcd5b6d7d6` for site-navigation. Exact before/after hashes of both runtime and all five verification changes are in `authorized-input-delta.json` under the task receipt directory.

Previous application/verification manifest bytes are preserved with baseline pins `eb2e2ca40b65efdb137501f632a3efbcaea3c9ac5d1ba9d7d43160eecd6c6b13` and `df04d9cc40608fa4231fbcd647e1805f13e442f657160aa3f55da97507e2b830`. Application and verification inputs remain separate; SQL/fixtures/tools are never application upload inputs. Every staged source is hash-checked before and after operations, with no broad-worktree source fallback.

## Actual final validation

| Gate                                                | Phase 1 final source                        | Fresh Phase 2 source                                                                                                |
| --------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Production build                                    | PASS /0                                     | PASS /0                                                                                                             |
| Strict app + verification TypeScript                | PASS /0 each                                | PASS /0 each                                                                                                        |
| Lint / scoped format                                | 11+11 batches, all /0                       | 11+11 batches, all /0                                                                                               |
| Full units                                          | Not rerun as a Phase 1 gate                 | **874 passed /31 files**, no failures/pending, /0                                                                   |
| Connected actual-handler/stateful provider mocks    | **55 passed /0**                            | **55 passed /0**                                                                                                    |
| Navigation regression file                          | **16 passed /0**, focused original also 1/1 | Included in full browser suite                                                                                      |
| Full Auth/public/home/focus/infrastructure browsers | Not the Phase 1 gate                        | **173 passed /0**, zero failed/skipped/flaky                                                                        |
| Original touch repetitions                          | **30/30**, no retries, /0                   | **30/30**, no retries, /0                                                                                           |
| Original history repetitions                        | **30/30**, no retries, /0                   | **30/30**, no retries, /0                                                                                           |
| Network isolation                                   | Existing guards active                      | **60 diagnostic checks /0**, zero unauthorized listener hits, plus unit/browser negatives                           |
| Fixture/private-output/trace scan                   | Deferred to complete simulation             | PASS /0, **23 traces /3,394 entries**, zero violations/fixture/private-credential/SQL-reference/environment markers |

Counts are per suite; do not sum UI interceptions and actual-handler mocks into a claim of real provider integration. Phase 2's 173 cases include 126 Auth/public (15 marketplace Production), 25 homepage, 16 focus/history and six infrastructure cases. Two independent 30-run batches per repetition type passed; this is not a claim about every device or an infinite absence of timing defects.

The browser additions check Back/Forward at 320/375/768/1440px, repeated traversal, immediate reversal, actual URL/content agreement, router-state retention, listener cleanup and renewed explicit planner focus. Existing hydration, rapid activation, keyboard and reduced-motion assertions remain intact. No homepage assertion was weakened.

## Receipts, isolation and preservation

All new evidence lives under fresh `build/auth-overnight-4hc34/` and `test-results/auth-turn4hc34-<uuid>/` roots:

- Baseline/preservation/deltas: `task-7d1c8abb-a887-456d-a733-1d99431bf363/`.
- Original reproduction: simulation **38387574-a14b-455a-9430-2ccfa1b97361**.
- Failed intermediate revision: **35f2889d-9200-4075-8e2b-c25d10da058a**.
- Final Phase 1: **c52954d7-d484-4e5a-b1f6-e6016ecb9608**.
- Fresh full Phase 2: **be10b7de-0f5c-42ef-989e-d533bc04ef97**.
- Separate identical-pin network clone: **4919f7d4-4047-44c3-a43a-4efb8aaa660d**.

Each operation records its real commands/CWD/environment names/exit codes and logs. Test servers use finite loopback ports, exact-target HTTP/CONNECT proxies, owned IPC cleanup and inherited Node network guards. No hosted request occurred. Browser Auth requests use only the local stateful model, even where their virtual origin is the canonical HTTPS hostname. No real user, email or password operation occurred.

The full preservation comparison passed for **331,942 pre-existing artifact entries**: file SHA-256/size/type and link target, without following junctions. No cleanup command removed old evidence. Fresh simulations copied installed dependencies locally without fetching and generated only isolated caches/builds/types/TLS/browser outputs. Historical ignored artifacts lost before this task remain **unrecovered**; preservation of today's baseline does not recover them.

Root HEAD/index remain `668304208b077589d931d9109b26d511db26b85e` / `f909e466a9ba61c5ec5577dd3c88a54a2280c5a053a9a3dd15d808793f3cb7be`. Frozen HEAD/index remain `ad0eaced8b15e5edeb2ab175b98b283f93252da5` / `c31eb1d009bd3149f8b74b372b0b4988c37f5491db8f4985e89f2c4f338f29bb`, Git-clean. Migration 001 hash remains `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`.

Windows sandbox process-creation error 1909 affected some orchestration/inspection launches; the required tool escalation reran only the same bounded local operations. Test guards remained active; actual failures were not hidden. Five unchanged historical documents' previous full-repository formatting failures remain outside scope; only actual scoped checks are reported.

## Remaining risks and next approval

Local review retains getUser-before-profile, self-owned conditional edits, exact-Origin/JSON CSRF controls, operation-specific transports, recovery isolation, success-only cookie staging, strict return destinations, no-store/noindex and logout uncertainty/fencing. No newly confirmed local Critical finding blocks planning. This does **not** validate real Supabase or signed-JWT RLS. SQL intentionally also permits owner avatar_url edits and admin profile reads; the traveler UI/DAL is narrower. Scope-local logout does not guarantee global immediate access-JWT revocation or cancel already accepted writes.

Hosted password policy, SMTP/recipients/inbox, installed templates/redirects, session/rate settings, signed-JWT/data security, cleanup and restore remain unverified. Vercel value provenance, full current source/deployment IDs, operator/protection/logging/integration behavior, default build parity and actual recovery eligibility remain unresolved. Physical-device coverage and infrastructure-level logging require separate evidence. Migrations 002–009, live inventory and inquiries remain held.

**Exact next approval:** authorize **local-only immutable candidate construction** from the application/verification manifests pinned above, under a separately agreed fresh path with guarded copying and verification, **without commits, tags, push, upload, deployment, hosted configuration or Auth operations**. The candidate-specific construction method must be reviewed first; no simulation is simply relabeled official. A traveler-only hosted execution packet also needs separate local preparation/review because the older five-actor harness is not implicitly approved.

After local candidate approval, all remote steps remain separate: hosted read-only prechecks/configuration evidence; exact settings/templates; bounded accounts/emails/API tests; cleanup scope then actual deletion; protected candidate upload; canonical promotion; rollback. **Deployment remains NO-GO.**
