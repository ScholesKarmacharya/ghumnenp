# Identity 001 fixture-only validation — execution record

Updated 2026-10-22. **The separately authorized ONE retry completed successfully: native exit 0, all documented I01–I14 notice groups PASS, two acknowledged ROLLBACKs, eight true final flags and independent read-only baseline comparison PASS.** I10 checks configuration metadata/read access only; configuration mutations remain untested. Target only **ghumne / enyfguwoqhcprqeuhain**. No further hosted write is authorized. Migration001/history remain applied exactly once;002–009 remain unapplied. This is bounded SQL identity/RLS evidence, not full Auth/API/marketplace security certification or tested recovery;0/210pgTAP. Earlier checkpoints below retain their historical scope.

New file: [identity-001-fixture-only-rollback.sql](validation/identity-001-fixture-only-rollback.sql), **24, 882 bytes /34 outer statements**. SHA-256:

`cbc749aa742e5dce66632c823d505b7d730dabbeeb8c3962e66fae492c96d06f`

The original [identity-001-rollback.sql](validation/identity-001-rollback.sql) remains byte-identical, hash `1b47e863140579af145b17aaed8e2770a2ab41d3b4eaab5cb8b068eddf35a679`, and **NO-GO** for the existing-configuration restriction. Its old runner/opt-in does not select this revision. The [original safety review](IDENTITY_001_SAFETY_REVIEW.md) is preserved as historical evidence.

## Authorized retry result — 2026-10-22

The owner explicitly authorized **one** retry of only the unchanged fixture-only file/hash using the corrected launcher. Local PowerShell5.1 syntax and actual nested Start-Process argument transport passed: the reviewed argument array was extracted from this document, echoed by Node without PostgreSQL/network, and matched all11arguments, including the complete session SET, connection string and a file path containing spaces. The actual launcher used that same array, contained no literal double quotes, rechecked target/source/CA/client/environment pins, held a read-only sharing lock on the SQL file, and created a local single-attempt marker. **24 focused offline safety tests across3files passed.** No SQL source, application code, database policy or migration file was changed.

Fresh independent read-only baselines completed **07:58:27Z / 13:43:27 Nepal**, native exit0/no diagnostics, pinned target/verify-full/TLS1.3/PostgreSQL17.11. Ledger, full001 metadata, safety and dependency definitions matched the previous receipts; nine selected record flags were false and other active/unknown client count was0. The owner renewed the quiet window, recorded at08:01:31Z, then completed the private native password prompt. Execution guards checked baseline/quiet-window freshness; the suite independently checked live entry guards before fixture INSERTs.

The **single retry completed08:04:14Z / 13:49:14 Nepal**, native exit **0**. It selected only `identity-001-fixture-only-rollback.sql`, hash `cbc749aa742e5dce66632c823d505b7d730dabbeeb8c3962e66fae492c96d06f`, with session-only opt-in SET, strict ON_ERROR_STOP/ON_ERROR_ROLLBACK controls and the source's explicit transactions. Transaction-local limits were **5s lock,60s statement,60s idle-in-transaction,90s whole write transaction**. Password wait precedes the SQL transaction and is not its runtime.

| Actual notice group | Result and observed scope                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I01                 | PASS: SQL Auth INSERT trigger created empty profiles and traveler roles; untrusted signup metadata did not grant agency/admin roles                                           |
| I02                 | PASS: anon denied identity/configuration/audit/ledger/private-helper reads                                                                                                    |
| I03–I06             | PASS: traveler own reads/allowed edits; foreign fixture hidden/edit affects zero rows; protected-column, direct-role/audit/helper/ledger operations denied                    |
| I07                 | PASS: T2 and both agency-role identities see/edit only their own profile; foreign edits and self-admin escalation denied                                                      |
| I08–I11             | PASS: intentional admin reads and own edit; foreign edit affects zero rows; direct role/audit/helper limits. **I10 is read/catalog only; no configuration UPDATE was tested** |
| I12–I14             | PASS: forbidden writes left hidden fixtures unchanged; restrictive Auth/profile FK blocked deletion; exact child-first synthetic deletion succeeded                           |

Both explicit **ROLLBACK** commands were acknowledged. The following independent in-file read-only transaction returned **all8true**: fixture Auth/profiles/roles/audit absent; complete settings/retention hashes unchanged; ledger unchanged;002absent. No COMMIT was issued or acknowledged. Expected PASS NOTICEs appear in stderr; Windows PowerShell formats the first native NOTICE as a NativeCommandError record. This is not a SQL failure: native exit0, all expected groups, both rollbacks and the final flags were separately checked; no ERROR/FATAL/PANIC/warning diagnostics occurred.

Independent five-file read-only postchecks completed **08:06:13Z / 13:51:13 Nepal**, native exit0/no diagnostics, same verify-full/TLS1.3/PostgreSQL17.11 connection. All five snapshot transactions explicitly reported read_only=on and acknowledged ROLLBACK. All four logical/catalog comparisons passed: exact001-only ledger, entire001object/permission metadata, full safety snapshot and managed-dependency definitions. Only physical estimated_rows is excluded from the dependency comparison. All9presence flags remain false; configuration hashes, helper bodies, triggers/defaults/FKs/sequence metadata and ACLs are unchanged. Other active/unknown clients remained0. Source001and suite hashes remain unchanged. **No selected persistent logical data or catalog state changed.** Normal logs/WAL/counters/dead tuples and other physical effects are outside this claim.

Private evidence under ignored `test-results/ghumne-read-only/`:

- `fixture-retry-baseline-20261022T075747Z-*`: fresh five-file baseline and PASS assessment.
- `fixture-retry-corrected-argv-assessment.json`: offline transport check of the documented array.
- `fixture-authorized-retry-20261022T080232Z-*`: native status/output/NOTICEs, verified result assessment and evidence hashes.
- `fixture-authorized-retry-launcher.txt`: actual reviewed launcher body, SHA-256 `294ffc9e6b10dc6e2a30693c76ed0afc14c081482bca11fb2e39aa2c51d1bd58`.
- `fixture-retry-post-20261022T080551Z-*`: independent snapshots and PASS comparison assessment.
- `fixture-retry-approval-20261022T075747Z-used.marker`: local prevention of reusing this one-attempt approval; never remove it to rerun.

**No security assertion failures were identified in this scope.** This uses existing anon/authenticated DB roles with simulated transaction-local claims, not signed tokens or real Auth/HTTP traffic. Agency-role fixtures validate identity boundaries only; live agency tenancy cannot be tested before002. Real signup/login/confirmation/deletion, JWT/session/refresh, Data API permissions, service-role usage, functional configuration UPDATE controls, later package/inquiry/subscription/pricing isolation, the210pgTAP assertions and restoration remain untested. Broad public default API grants and restrictive account-deletion dependencies remain review gates. **No further hosted write, retry,002,history operation, fixture or signup is authorized.** A next runtime phase needs its own exact scope/cleanup and explicit approval; migration002requires a separate decision. This run does not clear either gate automatically.

## First attempt — launch failure, 2026-10-22

Owner approved only the fixture-only file/hash and explicitly confirmed the quiet window. Fresh native read-only prechecks completed **07:34:51Z / 13:19:51 Nepal**, exit 0/no diagnostics: pinned target/verify-full/TLS 1.3/PostgreSQL 17.11, exact001-only ledger, unchanged source/schema/configuration/dependency fingerprints, nine absent record flags and zero other active/unknown client sessions. Local source/CA/query/client guards passed; the source remained read-locked during the attempt.

The **single authorized attempt ended 07:39:59Z / 13:24:59 Nepal, psql exit 1**. The nested Windows PowerShell `Start-Process ... -Command` launch lost the quotes around the inline session opt-in. psql received `--command=SET` plus separate arguments instead of the complete SET statement. Actual diagnostics included:

```text
psql: warning: extra command-line argument "=" ignored
psql: warning: extra command-line argument "yes" ignored
ERROR:  syntax error at end of input
LINE 1: SET
           ^
```

Strict error handling stopped before the selected SQL file executed. Its output file is empty: **zero I01–I14 cases ran, no fixtures were inserted, neither suite transaction began and no suite ROLLBACK was acknowledged**. This is an execution-path failure, not a failed RLS assertion or evidence of a security vulnerability. No retry, cleanup, migration, bookkeeping, policy/configuration change or other follow-up write was performed.

Independent read-only postchecks completed **07:45:38Z / 13:30:38 Nepal**, exit 0/no diagnostics, the same pinned connection/TLS 1.3/PostgreSQL 17.11. All five snapshot transactions explicitly reported read_only=on and acknowledged ROLLBACK. Ledger, full001 metadata, complete safety snapshot and managed-dependency definitions equal the fresh pre-attempt baseline; only physical `estimated_rows` is excluded from dependency comparison. Configuration hashes, helper bodies, triggers/defaults/FKs/sequence metadata and ACLs are unchanged. All nine presence flags remain false; history is exactly **202610200001 / identity**, with the reviewed source hash. Other active/unknown client count remains zero. Both migration001 and suite SHA-256 remain unchanged. **Selected persistent logical/catalog state is unchanged; physical logs/counters/WAL are outside this comparison.**

Private local receipts under ignored `test-results/ghumne-read-only/`:

- `fixture-preexecute-20261022T073439Z-*`: five independent pre-snapshots and assessment.
- `fixture-execution-20261022T073948Z-*`: actual failed attempt, native exit and diagnostics.
- `fixture-postexecution-20261022T074520Z-*`: five independent post-snapshots and PASS comparison assessment.
- `fixture-native-argv-local-assessment.json`: offline reproduction and corrected argument-transport check.

At that checkpoint the launch quoting defect was reproduced locally through the same nested PowerShell launch using a **Node argument echo only**, with no PostgreSQL invocation or network. The corrected argument array below preserved the complete opt-in as one argument, along with separate dbname/file arguments and a path containing spaces. Earlier syntax-only runner checks had not tested argument transport. The next attempt required separate approval/fresh prechecks/a renewed quiet window; those were subsequently obtained for the one successful retry recorded above. Real Auth/API signup, JWT handling, deletion, configuration UPDATE behavior, later marketplace security and recovery remain untested;0/210pgTAP.

## What changed and exact prospective writes

Preparation checkpoint before the attempted execution: **210 local unit tests across 14 files passed**, strict TypeScript, targeted zero-warning ESLint, SQL/PLpgSQL parsing and PowerShell command syntax checks passed. The revision has 34 outer statements; procedural/static/dynamic mutation probes are parsed separately. Tests restrict DML to the four fixture tables, require synthetic-ID UPDATE/DELETE predicates, disallow upserts/configuration DML and pin old/new hashes. A read-locked local hash check confirms the file-read approach; no native test invocation had run at that checkpoint. Syntax-only checks did not detect the subsequent launcher quoting failure. These 210 unit tests are distinct from the existing 210 pgTAP assertions, all unexecuted. No application/UI code changed; browser/build evidence remains the earlier checkpoint.

All configuration DML has been removed, including **both positive admin updates and both expected-denial non-admin attempts**. marketplace_settings and retention_policies are read/hashed only. Their UPDATE behavior is deferred; catalog grants are not presented as functional mutation proof. No existing configuration/user/application row is deliberately edited or deleted.

Distinct fixture namespace: UUIDs `1d001002-0000-4000-8000-000000000001` through `...000005`; audit fixture `...000101`, forbidden audit INSERT probe `...000102`. SQL-only addresses are `ghumne-identity-fixture-only-*@example.invalid`. They are not deliverable inboxes, passwords or real signup accounts. No Auth API, session, refresh token, identity-provider record or mail delivery is created by this SQL.

Within the **first explicit repeatable-read transaction**, the exact allowed fixture effects are:

1. INSERT five synthetic auth.users rows. The existing verified trigger INSERTs five empty profiles and five traveler-role rows. Spoofed metadata deliberately asks for admin/agency/display-name values and must be ignored.
2. Trusted postgres setup INSERTs two agency application-role rows and one admin application-role row. Eight role rows total; no PostgreSQL role is created.
3. INSERT one fixed synthetic audit row, actor synthetic admin, target synthetic profile, agency_id NULL, clearly labelled reason/metadata.
4. Each of the five identities UPDATEs only its own newly created profile; profile timestamp trigger runs. Forbidden foreign edits target only other fixture IDs. Protected role/identity-column/audit writes target only fixture IDs. If a permission defect unexpectedly allows a probe, raise an error and abort the transaction; never continue to commit.
5. Expected-denial private.write_audit probe, if unexpectedly executable, can only INSERT a new synthetic actor/target audit row with a generated UUID; it is followed by failure/rollback. No existing row is targeted. Other denial probes are reads or mutations of fixture records.
6. Attempt Auth DELETE for T2 while its profile exists; require23503 and retained fixture. Then DELETE that fixture's single traveler role, profile and Auth row by its exact UUID. No CASCADE/TRUNCATE/prefix-based cleanup, existing-account deletion or trigger disabling.
7. **ROLLBACK everything.** An independent repeatable-read READ ONLY transaction verifies eight footprint/history/configuration booleans, then **ROLLBACK** again.

Guards require no committed Auth users/identities/sessions/refresh tokens, profiles/roles/audit or Storage buckets/objects, so this packet does not authorize running against an occupied database. Fixed-key INSERTs do not upsert/reuse existing accounts. Foreign keys and uncommitted parent IDs prevent another committed account from becoming a fixture child. No writes to migrations/history, configuration, Storage, plans, agencies, packages or policies occur.

## Coverage and explicit limits

| Cases               | Coverage retained                                                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I 01                | Database Auth INSERT trigger makes empty profile/traveler only; signup metadata cannot grant roles or publish profile values                                                                                          |
| I 02                | No-token anon DB role denied identity/configuration/audit/ledger/private helper reads                                                                                                                                 |
| I 03–I 06           | Traveler own reads/edit succeeds; foreign fixture hidden/edit rejected; self-role escalation, protected profile columns, direct profile creation/deletion, audit mutation, restricted helper and ledger access denied |
| I 07                | T2/G1/G2 own reads/edits; foreign fixture edits denied; agency application role does not imply admin; configuration/audit reads hidden                                                                                |
| I 08–I 09           | Admin intentionally reads five fixture profiles/eight roles/audit and configuration; edits own profile; foreign profile edit still affects zero rows                                                                  |
| I 10                | **Read/catalog only**: declared configuration UPDATE grant exists; complete configuration fingerprints unchanged. Functional config UPDATE allowance/denial is deferred                                               |
| I 11                | Application admin still cannot directly write roles/audit or execute private.require_admin                                                                                                                            |
| I 12–I 14           | Hidden fixture unchanged; Auth/profile restrictive FK works at SQL level; exact fixture child-first deletion succeeds before rollback                                                                                 |
| Final read-only row | Fixture Auth/profiles/roles/audit absent, complete settings/retention hashes unchanged, exactly reviewed001 ledger row, 002 absent                                                                                    |

anon/authenticated assertions use SET LOCAL ROLE and transaction-local simulated JWT claims. Assertions check current_user so owner execution is not mistaken for RLS proof. postgres only provisions fixtures and performs final trusted inspection/deletion checks. No RLS toggle, bypass grant or database-role creation is performed.

This does **not** validate real Auth signup/login/confirmation/deletion APIs, JWT signing/expiry/refresh, HTTP Data API behavior, mail/providers/CAPTCHA/rate limits, service-role security, live agency membership/isolation, real admin onboarding, configuration mutations, pricing/subscriptions/packages/inquiries/sponsorship or restoration. Agency-role fixtures are identities only because002is absent. The existing210 pgTAP assertions still require later migrations/disposable-environment approval. Only the documented SQL scope now has actual execution/rollback and independent postcheck evidence above.

## Concurrency, indirect effects and failure handling

The suite uses repeatable read so later unrelated commits do not change its initial snapshot/counts. It has **no explicit table/advisory locks**, no cancellation/termination of other sessions, no global config DML and no predicates updating/deleting existing rows. All mutation predicates are exact synthetic IDs or the fixed UUID actor loop. Five helper sources, managed auth.uid fingerprint, trigger topology, all 16 defaults/generated expressions reached by fixture DML, API role/owner boundaries and complete configuration fingerprints are checked before INSERTs.

At entry it stops if another client is active, in a transaction or has unknown activity state. **That is a start-time observation, not a barrier against traffic starting later.** Require an owner-confirmed quiet window with no concurrent application use, migrations, signup, dashboard edits or test runs. A new unrelated record after the snapshot will be reported by the separate postcheck, not deleted. Any unexpected traffic/drift means stop and inspect, not retry/repair automatically.

Ordinary DML still takes normal locks compatible with many other reads/writes; it can conflict with DDL or a colliding fixture key and uses shared CPU/I/O/resources. Cannot promise zero operational impact in a shared hosted database. If that is required, **NO-GO** until an isolated disposable environment exists; no quota/project/billing workaround is authorized. Timeouts are local:5s lock, 60s statement, 60s idle-in-transaction and **90s whole write transaction**. Normal timeout/interruption aborts the transaction and releases locks when the backend ends it; do not interpret a connection failure as success. [PostgreSQL isolation](https://www.postgresql.org/docs/17/transaction-iso.html), [locking](https://www.postgresql.org/docs/17/explicit-locking.html), [transaction timeout](https://www.postgresql.org/docs/17/runtime-config-client.html#GUC-TRANSACTION-TIMEOUT).

No sequence call, network/dblink request, DDL, filesystem operation, NOTIFY, psql include/shell escape or COMMIT appears in the reviewed file. Auth writes are direct SQL: no Auth-service signup/token/email hook is requested. Only the known application row triggers are allowed; reviewed sources contain no external requests. Unknown default/trigger/source drift stops before fixtures. UUID randomness/timestamps are not database sequences. The managed refresh_tokens sequence is not used by this suite.

Both transactions end with ROLLBACK; DO blocks inside an explicit transaction cannot commit. Expected42501/23503 errors are caught in subtransactions; unexpected errors stop psql. No wrapper --single-transaction or final COMMIT is allowed. A connection failure can leave a backend alive briefly; timeout/disconnect must resolve it and fresh reads must confirm state. No automatic retry. WAL, transaction IDs, monitoring/logs, dead tuples and resource use are not erased by rollback. [DO transaction restrictions](https://www.postgresql.org/docs/17/sql-do.html), [psql error handling](https://www.postgresql.org/docs/18/app-psql.html).

## Fresh hosted evidence — preparation only

Initial read-only attempt failed password authentication at 07:01:29Z; no inspection SQL ran. Owner explicitly requested one manual retry. **Retry completed 2026-10-22 07:04:41Z /12:49:41Nepal**, exit 0/no diagnostics, pinned verify-full/TLS 1.3/PG17.11 and explicit BEGIN READ ONLY/ROLLBACK files. This is not a test run.

Ledger, entire001 metadata and safety JSON all exactly equal the prior successful baseline. History is **one 202610200001 /identity row**, one 6918-byte source element with hash `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`. All five deployed helper bodies match source; only expected triggers/no rules; nine selected identity/Auth/Storage flags false. Source 001and002and original test hashes remain unchanged. No002–009, roles/extensions/policies/settings or other hosted write ran.

Ignored evidence prefix: `test-results/ghumne-read-only/identity-fixture-retry-20261022T070428Z`; failed attempt prefix `identity-fixture-preparation-20261022T070041Z`. Both private connection parameters and CA/client pins are unchanged; no password was recorded. These dated results do not certify a future execution window or current traffic. The new activity probe is prepared, not run in this snapshot.

## Pre-test and post-test read-only procedure

Before any separately approved execution, run the same guarded native read-only bundle in a separate invocation, with pinned target/CA/client/query hashes and a hidden password prompt:

1. [Ledger](preflight/hosted-001-ledger-post-read-only.sql): exact001 only/source hash/ACLs.
2. [001objects and permissions](preflight/hosted-001-post-read-only.sql).
3. [Full logical safety snapshot](preflight/hosted-identity-safety-read-only.sql), SHA-256 `67bbe5005b4cf8ea0252c4ba716cfe866bb69fe2d65b336e5a0f0b637ebdf0d1`.
4. [Managed dependencies/publications/settings](preflight/hosted-001-dependencies-read-only.sql).
5. [Activity count](preflight/hosted-identity-activity-read-only.sql), SHA-256 `411dea97764e55c6116d8af1bb06c1fa4c795663bdf919fc78a005e449a2b35a`: other_active_or_unknown_clients must be0 immediately before the test; owner quiet-window confirmation is also required.

Every query is explicit READ ONLY and ends ROLLBACK, returns only reviewed metadata/booleans/hashes, never raw Auth records, source bodies, trigger arguments or credentials. Preserve parsed JSON privately under ignored test-results. The source-hashing/redaction envelope and function/relation allowlists have offline AST tests. Complete settings/retention fingerprints remain:

- Settings `ae69471223c64ec6569c37387e080354cd233a803dc04d3ffa86b2652f145b1c`.
- Retention `03b872cdc3843d770edea222dec675734c27bb4bb0d9923415663dbba879d531`.

After success **or failure**, independently repeat the read-only bundle; never automatically run more fixture SQL after an error. A successful suite requires eight true in-file booleans and equal before/after ledger,001 metadata and safety/config/function/trigger/default/FK/sequence fingerprints. Presence flags must remain false; all five sources must still match. Compare schema/dependency definitions, excluding physical estimated_rows/monitoring counters; independent snapshots cannot prove global physical equality. Sequence view NULL is preserved as NULL, not inferred as a full sequence restore/readback test. Any unexpected record/change, unknown required value, missing output or error is **STOP**; do not delete records to make results pass. The failed-launch and successful-retry postchecks are separate receipts above; only the successful retry reached all eight in-file flags.

## Corrected native procedure — completed once; any repeat is HOLD

This procedure completed once under the separate retry approval above; it is retained for audit, **not permission to repeat**. Any future repeat requires renewed approval, five fresh read-only prechecks and a renewed owner-confirmed quiet window, using **only the unchanged file/hash above** with the same fixture effects and timeout/rollback scope. Use an ordinary native interactive Windows PowerShell window under the existing Windows account. The read-only sharing handle prevents replacing/editing the SQL file after hashing. Preserve the single-quoted array strings when passing a body through Start-Process; do not reconstruct the broken inline --command="SET ..." form. Check actual argument transport before requesting a hosted password.

```powershell
$ErrorActionPreference = 'Stop'
if ([Security.Principal.WindowsIdentity]::GetCurrent().User.Value -ne 'S-1-5-21-4050626127-617017809-3330928846-1001') { throw 'STOP: Windows account changed' }
$fixtureRepo = 'C:\Users\Acer\Desktop\CODE\GhumneAd'
Set-Location -LiteralPath $fixtureRepo
$fixtureSql = (Resolve-Path -LiteralPath 'supabase\validation\identity-001-fixture-only-rollback.sql').Path
$fixtureExpectedPath = Join-Path $fixtureRepo 'supabase\validation\identity-001-fixture-only-rollback.sql'
if ($fixtureSql -ne $fixtureExpectedPath) { throw 'STOP: unexpected suite path' }
$fixtureEntry = Get-Item -LiteralPath $fixtureSql
while ($null -ne $fixtureEntry) {
  if ($fixtureEntry.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'STOP: reparse path' }
  if ($fixtureEntry.FullName -eq $fixtureRepo) { break }
  $fixtureEntry = Get-Item -LiteralPath ([IO.Directory]::GetParent($fixtureEntry.FullName).FullName)
}
$fixturePsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$fixtureCa = 'C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt'
if ((Get-FileHash -LiteralPath $fixtureCa -Algorithm SHA256).Hash.ToLowerInvariant() -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'STOP: CA changed' }
if (@(Get-ChildItem Env:PG*).Count -ne 0) { throw 'STOP: PG overrides present; do not print their values' }
$fixtureVersion = & $fixturePsql --version
if ($LASTEXITCODE -ne 0 -or $fixtureVersion -notmatch '^psql \(PostgreSQL\) 18\.4$') { throw 'STOP: client changed' }
$fixtureConnection = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_identity_fixture_only'
$fixtureHandle = [IO.File]::Open($fixtureSql, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
$fixtureHasher = [Security.Cryptography.SHA256]::Create()
try {
  $fixtureDigest = [BitConverter]::ToString($fixtureHasher.ComputeHash($fixtureHandle)).Replace('-', '').ToLowerInvariant()
  if ($fixtureDigest -ne 'cbc749aa742e5dce66632c823d505b7d730dabbeeb8c3962e66fae492c96d06f') { throw 'STOP: suite changed' }
  $fixtureHandle.Position = 0
  $fixtureArgs = @(
    '--no-psqlrc', '--set=ON_ERROR_STOP=on', '--set=ON_ERROR_ROLLBACK=off',
    '--set=AUTOCOMMIT=on', '--password', '--dbname', $fixtureConnection,
    '--command', 'SET ghumne.allow_identity_fixture_only = ''yes''',
    '--file', $fixtureSql
  )
  $fixtureRunPreference = $ErrorActionPreference
  try {
    # Windows PowerShell 5 can surface ordinary native NOTICE stderr as an error record.
    # SQL error-stop flags stay enabled; capture the native exit immediately.
    $ErrorActionPreference = 'Continue'
    & $fixturePsql @fixtureArgs
    $fixtureExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $fixtureRunPreference
  }
  Write-Host ('Fixture-only SQL exit: ' + $fixtureExit)
  if ($fixtureExit -ne 0) { throw 'STOP: inspect read-only; no retry or automatic cleanup' }
} finally {
  $fixtureHasher.Dispose()
  $fixtureHandle.Dispose()
}
```

The single --file is the new suite; the only extra SQL is the explicit **session-only** opt-in SET. No other SQL file, migration, ledger, CLI resolver, real Auth signup or pgTAP runner is selected. The original opt-in name cannot unlock this revision. AUTOCOMMIT=on preserves the file's explicit transaction boundaries; it does not insert a COMMIT inside them. ON_ERROR_STOP=on/ON_ERROR_ROLLBACK=off stop unhandled errors; no fallback/continue script. Never use a wrapper --single-transaction, pipe directory SQL, switch targets, or add a final commit. Password is entered only at the native hidden prompt, not saved in the command, environment, repository or logs. TLS stays verify-full.

Exit0 alone is insufficient: require all I 01–I 14 notices (I 10 read-only/catalog scope), two ROLLBACK acknowledgements, eight true final flags and passing independent post-snapshot comparison. On a failed guard, source difference, timeout, query error or ambiguous outcome: stop, inspect read-only, preserve diagnostics without secrets, and wait for a new decision. No automatic retry, cleanup, source amendment or migration.

Historical approval scope: “Authorize one new attempt of only the unchanged fixture-only file/hash on enyfguwoqhcprqeuhain using the corrected argument-array runner, after fresh prechecks and a renewed confirmed quiet window; permit only its new synthetic records/fixture mutations and rollback/postchecks. Stop on error without automatic retry. No configuration DML, real signup, pgTAP, 001 replay/bookkeeping, 002–009 or unrelated hosted write.” Both authorized invocations have finished: the first stopped before the suite and the separately approved single retry passed. **No further hosted write or repeat is authorized.** Backup recovery is still not restore-tested; no new risk acceptance is inferred.
