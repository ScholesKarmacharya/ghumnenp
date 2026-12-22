# Identity 001 rollback suite: final safety review

**Follow-up22October:** the original file reviewed here is preserved and stays NO-GO. A separately named [fixture-only revision and execution packet](IDENTITY_FIXTURE_ONLY_EXECUTION_PLAN.md) now removes all configuration DML. Its new hash, scoped coverage/limitations, fresh read-only receipt and separate approval gates are authoritative for the replacement; no suite has executed.

Reviewed 2026-10-22. **NO-GO for execution under the current requirement that no existing application record be modified. No test was executed.** This is a scope conflict, not evidence that the transaction contains a commit. The pinned file has been preserved unchanged.

Only target: **ghumne / enyfguwoqhcprqeuhain**. File: [identity-001-rollback.sql](validation/identity-001-rollback.sql). Verified SHA-256 **`1b47e863140579af145b17aaed8e2770a2ab41d3b4eaab5cb8b068eddf35a679`**. PostgreSQL client18.4 and pinned CA hash remain unchanged. Migration001 and its bookkeeping must not run again.

## Decision and requirement conflict

The suite's I10 case deliberately UPDATEs two existing seed/configuration records:

- public.marketplace_settings singleton: package_reconfirmation_days30→31.
- public.retention_policies category profiles: retain_days NULL→1; purge_enabled stays false.

Non-admin I05 also attempts UPDATE on those existing rows and expects zero affected rows. If an authorization defect allows either attempt, that existing row is temporarily modified before the test raises an error. ROLLBACK discards transactional changes, but it does not make these operations reads or fixture-only writes. They can take row locks, produce WAL/dead tuples and appear in monitoring/logs. No persistent inquiry/purge setting change is intended.

Consequently, **“no committed application changes” is the intended design; “no existing application record can be modified” is not true of this file.** Do not reinterpret the latest instruction as approval for the exception. To comply literally, prepare a separately named revision removing **all configuration DML**, including expected-denial attempts; defer configuration UPDATE authorization tests. Alternatively, the owner must explicitly authorize these two temporary existing-row updates. Either path still needs separate exact-file execution approval and fresh guards. No source revision or write approval is inferred here.

## Actual hosted read-only evidence

Native inspection completed **2026-10-22 06:43:13Z /12:28:13 Nepal time**, exit0, no diagnostics. Pinned Session Pooler host aws-0-ap-northeast-1.pooler.supabase.com, project-specific user postgres.enyfguwoqhcprqeuhain, database postgres, existing public CA, sslmode=verify-full; actual TLS1.3, PostgreSQL17.11, current/session user postgres. Each query used explicit BEGIN READ ONLY/local timeouts/ROLLBACK. No startup read-only guarantee was assumed.

Ignored evidence prefix: `test-results/ghumne-read-only/identity-safety-20261022T064248Z`. The native status/output plus ledger/identity/safety/dependencies JSON files contain no password, user records, raw function bodies or trigger arguments.

- Entire ledger and001metadata JSON exactly match the previous verified receipts: one correct001row, five RLS tables/six policies, narrow effective grants, expected helpers/triggers/configuration. Application schemas/history/extensions unchanged.
- Auth users, identities, sessions, refresh tokens; profiles, application roles, audit; Storage buckets/objects all absent at this snapshot. No real user is created by this inspection. This is not a guarantee about future concurrent activity or other integrations.
- **All five deployed private helper body hashes exactly match the pinned001source**, with expected owner, language, definer flags, ACLs and empty search_path. Source bodies were hashed inside PostgreSQL and never returned.
- Only noninternal triggers on inspected application relations/auth.users are ghumne_profile_created and profiles_touch, enabled. No rewrite rules were found. No extra database webhook trigger was observed on those relations.
- Inspected default/generated expressions have no recorded sequence dependencies and no application/extension function dependencies. PostgreSQL omits dependency rows for some pinned built-ins; an empty function-dependency list alone is not proof an expression has no calls. Known001defaults resolve to UUID/timestamp/literal expressions.
- One managed sequence auth.refresh_tokens_id_seq is present; operator SELECT privilege true, pg_sequences.last_value NULL. The suite does not call nextval/setval or create refresh tokens. NULL is a view result, not proof of every internal sequence flag or a restore test.
- auth.uid() remains managed SQL, invoker, owner supabase_auth_admin; its body fingerprint is recorded for before/after comparison. Unlike the five application helpers, this fingerprint alone does not establish an independently reviewed Auth source version.

Configuration fingerprints, including all stored columns/timestamps/notes:

| Configuration        | Pre-test fingerprint                                               |
| -------------------- | ------------------------------------------------------------------ |
| marketplace_settings | `ae69471223c64ec6569c37387e080354cd233a803dc04d3ffa86b2652f145b1c` |
| retention_policies   | `03b872cdc3843d770edea222dec675734c27bb4bb0d9923415663dbba879d531` |

This is a baseline only. **There is no post-test snapshot because no test ran.** Reuse of these dated values cannot replace an immediate pre-execution baseline and confirmed quiet window.

## Statement-by-statement transaction review

All33outer statements and all DO bodies/dynamic SQL strings were reviewed and parsed offline. No COMMIT/END transaction, PREPARE TRANSACTION, DDL, COPY, VACUUM, nextval/setval, network/dblink call, NOTIFY, filesystem export, psql include/shell command or extension/role creation appears in the suite.

| Statement | Operation                                     | Effects / boundary                                                                                                                                               |
| --------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1         | BEGIN                                         | Starts the only write transaction                                                                                                                                |
| 2         | SET LOCAL search_path                         | pg_catalog only; session-local                                                                                                                                   |
| 3         | SET LOCAL lock_timeout                        | 5seconds                                                                                                                                                         |
| 4         | SET LOCAL statement_timeout                   | 60seconds per statement, not a whole-run time limit                                                                                                              |
| 5         | SET LOCAL idle_in_transaction_session_timeout | 60seconds while idle, not a wall-clock run limit                                                                                                                 |
| 6         | Guard DO                                      | Requires opt-in, PG17/operator, exact001ledger/source hash, no later agencies/audit trigger, empty identity/Auth state and expected seed configuration; no write |
| 7         | INSERT auth.users                             | Five fixed synthetic IDs/emails, no passwords/sessions; trigger creates five profiles/traveler rows                                                              |
| 8         | I01 DO                                        | Bootstrap/metadata isolation assertions, reads only                                                                                                              |
| 9         | INSERT user_roles                             | Two agency application roles, one admin; trusted fixture setup                                                                                                   |
| 10        | INSERT audit_logs                             | One fixed synthetic audit ID/actor; NULL agency_id                                                                                                               |
| 11        | SET LOCAL ROLE anon                           | Ordinary DB role, not owner assertions                                                                                                                           |
| 12        | SELECT set_config                             | Transaction-local anon claim simulation                                                                                                                          |
| 13        | I02 DO                                        | Seven expected-denial SELECT probes, no successful mutation intended                                                                                             |
| 14        | RESET ROLE                                    | Returns to checked postgres session role; no DB role creation                                                                                                    |
| 15        | SET LOCAL ROLE authenticated                  | Ordinary DB role                                                                                                                                                 |
| 16        | SELECT set_config                             | Transaction-local T1 claims                                                                                                                                      |
| 17        | I03–I06 DO                                    | Own fixture profile edit, foreign fixture edit denial, existing config UPDATE denials, protected role/column/audit/helper/ledger probes                          |
| 18        | RESET ROLE                                    | Trusted setup role resumes                                                                                                                                       |
| 19        | SET LOCAL ROLE authenticated                  | Ordinary DB role                                                                                                                                                 |
| 20        | I07 DO                                        | T2/G1/G2 simulated claims, own fixture edits, foreign fixture edit denial and self-admin rejection                                                               |
| 21        | RESET ROLE                                    | Trusted setup role resumes                                                                                                                                       |
| 22        | SET LOCAL ROLE authenticated                  | Admin still uses ordinary authenticated DB role                                                                                                                  |
| 23        | SELECT set_config                             | Transaction-local synthetic admin claims                                                                                                                         |
| 24        | I08–I11 DO                                    | Admin reads, own fixture edit, foreign fixture edit denial; **updates two existing configuration rows**; other protected write/helper denials                    |
| 25        | RESET ROLE                                    | Trusted operator resumes                                                                                                                                         |
| 26        | I12–I14 DO                                    | Verify hidden fixture unchanged; expect FK rejection deleting T2 Auth; delete T2 role/profile/Auth in order by exact fixture UUID                                |
| 27        | ROLLBACK                                      | Discards every write in statements7–26, including trigger/configuration writes                                                                                   |
| 28        | BEGIN READ ONLY                               | Starts independent footprint transaction                                                                                                                         |
| 29        | SET LOCAL search_path                         | pg_catalog                                                                                                                                                       |
| 30        | SET LOCAL statement_timeout                   | 15seconds                                                                                                                                                        |
| 31        | SET LOCAL lock_timeout                        | 3seconds                                                                                                                                                         |
| 32        | SELECT footprint                              | Six boolean checks; does not compare every stored config column/timestamp or full metadata                                                                       |
| 33        | ROLLBACK                                      | Ends read-only verification transaction                                                                                                                          |

Expected42501/23503 failures are handled inside PLpgSQL subtransactions. Unexpected success raises an uncaught error; other errors stop psql with ON_ERROR_STOP. There is no path in reviewed SQL that commits partial data. A client failure closes the connection and leaves the open transaction to abort; network loss can leave locks until backend disconnection/timeout is detected. Stop and inspect; never auto-retry. [psql strict error handling](https://www.postgresql.org/docs/18/app-psql.html), [ROLLBACK semantics](https://www.postgresql.org/docs/17/sql-rollback.html).

The suite's BEGIN does not explicitly choose an isolation level, acquire table locks or stop other sessions. Emptiness checks are a moment-in-time guard, not a concurrency guarantee. Fixed UUID inserts fail on collisions rather than overwrite accounts; all profile/role/Auth deletion targets are fixture IDs. A quiet window and fresh drift checks remain necessary, and concurrent traffic can invalidate test counts or footprint comparisons. Do not promise that future real records cannot appear simply because the earlier snapshot is empty. [PostgreSQL isolation and nontransactional sequence effects](https://www.postgresql.org/docs/17/transaction-iso.html).

## Indirect effects and test validity

Reviewed application trigger bodies only insert fixture profile/traveler rows or set profile.updated_at. Their source contains no external calls, sequence manipulation, dynamic SQL or transaction control. UUID generation consumes randomness, not a database sequence. Timestamp functions and transaction-local JWT settings do not commit rows.

Auth INSERT/DELETE is direct SQL, not a call to the Supabase Auth API. Therefore this suite does not request signup mail, issue a session or exercise Auth-service signup/token hooks. Database triggers and foreign-key actions are separate and were inspected. Incoming managed Auth FKs include CASCADE and SET NULL actions; the fixed synthetic T2 has no service-created child records. Unknown future triggers/rules/defaults or source drift must stop a run. Configured Auth-service hooks/settings have not been independently fetched; do not claim real signup behavior has been verified. [Supabase Auth hook model](https://supabase.com/docs/guides/auth/auth-hooks).

anon/authenticated assertions run under SET LOCAL ROLE; JWT sub/role values are simulated transaction-local claims. Traveler/agency/admin are application-role rows, never new PostgreSQL roles. postgres provisions fixtures and checks cleanup only; owner access is not used to certify ordinary RLS. Agency role alone has no tenancy meaning before002. This suite does not prove JWT signing/expiry, HTTP permission/status behavior, service-role safety, actual Auth signup/deletion, cross-agency business isolation or later pricing.

Rollback does not undo every server side effect: WAL, transaction IDs, logs, query statistics, statement notices, locks while running, dead tuples/storage and service usage can persist or occur. Read-only inspection itself can change monitoring counters. Sequence changes would survive rollback if a call were introduced; no such call is found on reviewed paths. Before/after snapshots verify selected logical state, not physical identity of the database or external services. Restore remains untested; no managed scheduled backup/spare Free project exists.

## Pre-test and post-test snapshot procedure — read-only only

Use the same **whole-file** read-only bundle immediately before and after any separately approved run, including an errored/uncertain run:

1. [001ledger snapshot](preflight/hosted-001-ledger-post-read-only.sql).
2. [001objects/ACLs/configuration snapshot](preflight/hosted-001-post-read-only.sql).
3. [New identity safety snapshot](preflight/hosted-identity-safety-read-only.sql), SHA-256 `67bbe5005b4cf8ea0252c4ba716cfe866bb69fe2d65b336e5a0f0b637ebdf0d1`.
4. [Managed dependencies/publications/settings snapshot](preflight/hosted-001-dependencies-read-only.sql).

Each file begins READ ONLY and ends ROLLBACK. No functions from application/extension schemas are called. Only reviewed pg_catalog routines and catalog views are evaluated. SQL-side SHA256 envelopes prevent returning source/configuration text. The preflight AST tests enforce the read-only transaction, statement/function/relation allowlists and source-hashing envelope.

Run these in a **separate native read-only invocation**, not appended to a test runner that could continue after a test error. Example for the new snapshot, after the existing local CA/client/target/hash guards, with a hidden interactive password prompt:

```powershell
# READ-ONLY snapshot only. No test file or opt-in is included.
$identitySnapshotPsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$identitySnapshotConnection = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_identity_safety_readonly'
$identitySnapshotFile = 'C:\Users\Acer\Desktop\CODE\GhumneAd\supabase\preflight\hosted-identity-safety-read-only.sql'
if ((Get-FileHash -LiteralPath $identitySnapshotFile -Algorithm SHA256).Hash.ToLowerInvariant() -ne '67bbe5005b4cf8ea0252c4ba716cfe866bb69fe2d65b336e5a0f0b637ebdf0d1') { throw 'STOP: snapshot changed' }
& $identitySnapshotPsql --no-psqlrc --set=ON_ERROR_STOP=1 --password --dbname=$identitySnapshotConnection --file=$identitySnapshotFile
if ($LASTEXITCODE -ne 0) { throw 'STOP: read-only snapshot failed' }
```

Save metadata/booleans/hashes privately under ignored test-results, never credentials. Compare parsed JSON canonically, preserving array order, not console column formatting. Require ledger and001metadata equality; nine false presence flags; both complete config fingerprints equal; source/trigger/rule/default/FK/sequence metadata unchanged; source matches true; grants/owners/RLS and platform configuration unchanged. Compare dependency relation definitions but exclude estimated_rows/monitoring estimates from logical equality. NULL where a required presence/hash/permission is unknown is a stop; a known never-read sequence NULL is recorded as such, not turned into zero.

These are independent read-only transactions rather than an atomic snapshot of the entire platform. Any concurrent change makes equality inconclusive: stop, inspect read-only and identify it; do not auto-delete/repair data. The final execution window must repeat all guards and owner quiet-window confirmation. The existing six flags inside the suite are insufficient as the only post-test evidence.

## Test runner assessment and next approval

The earlier command in [IDENTITY_VALIDATION_PLAN.md](IDENTITY_VALIDATION_PLAN.md) selects **one explicit --file**, this exact suite; its only other SQL is the explicit session opt-in SET. --no-psqlrc excludes local startup scripts; ON_ERROR_STOP stops on unhandled errors. No directory wildcard, include, CLI push/test db, migration runner, extension installation, database-role creation or follow-up file is involved. Connection uses verified TLS and a private native password prompt. Hash/CA/client/PG-environment checks are required; no password-bearing URL or plaintext credential storage. Do not add --single-transaction: it introduces wrapper transaction/commit behavior around a file with its own boundaries.

**That execution command is currently blocked by this safety review. No execution-ready GO command is issued.** Exact-file hashing does not resolve the existing-row exception, make stale snapshots current or prove arbitrary indirect functions safe. All five application function sources are now positively matched; the managed auth.uid fingerprint and Auth-service settings retain the stated limits.

Next action: locally prepare/review a separately hashed fixture-only revision that removes all configuration DML (recommended), or obtain explicit acceptance of the two temporary existing-row updates and concurrency/logging limits. Then present the concrete file/runner/snapshot scope for **separate explicit rollback-test execution authorization**. Neither this review nor either decision authorizes execution, real signup, pgTAP,002, bookkeeping, settings/policy changes or any other hosted write.

Local verification: **205 unit tests across13 files passed**, strict TypeScript and zero-warning ESLint on changed code passed, SQL/PLpgSQL parsed without execution. The new read-only snapshot passes AST read-only/allowlist checks; source/configuration/trigger-definition fingerprints must remain inside SQL-side SHA256 envelopes. Each of the five expected source-body hashes is checked against the actual pinned001source by an offline regression. The original rollback suite's approved hash and both deferred pgTAP sources are unchanged. No application/UI code changed.
