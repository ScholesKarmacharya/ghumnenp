# Migration 001 history bookkeeping approval packet

Prepared/reviewed and executed **2026-10-22, Asia/Katmandu**. Target **enyfguwoqhcprqeuhain only**. **Bookkeeping SUCCESS: exit 0, explicit COMMIT acknowledged. Read-only postchecks PASS. Do not rerun this file or migration 001.** The exact owner authorization is consumed for this completed operation; no further hosted write is authorized. The held/preparation examples below are historical records, not permission to execute them again.

## Actual execution and verification — 2026-10-22

The owner explicitly authorized only this file, SHA-256 **ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f**, on the exact Ghumne target, conditional on fresh guards. No migration or ledger source bytes changed.

| Stage                 | Actual outcome                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local guards          | Native psql 18.4, pinned CA/file/source/query hashes and offline development target check passed; 43 focused tests passed                                                                                                                                                                                                                                                                                            |
| Fresh hosted guards   | Completed **03:33:30Z / 09:18:30 Nepal time**, exit 0/no diagnostics; verified target-specific pooler login, verify-full/TLS 1.3/PostgreSQL 17.11/UTF8, explicit read-only on. Complete identity metadata, policy/constraint definitions and expected object inventory unchanged. History schema/table absent; selected Auth/Storage records absent; all six quiet-window activity/lock/prepared/unknown counts zero |
| Only authorized write | Exact reviewed native one-file invocation, existing postgres operator, private password, file's transaction-local 5-second lock/30-second statement limits; guard returned 1. Output BEGIN/SET x3/guard/CREATE SCHEMA/REVOKE/CREATE TABLE/REVOKE/INSERT 0 1/COMMIT. Native exit **0**, no diagnostics; COMMIT acknowledged **03:36:37Z / 09:21:37 Nepal time**. No retry                                             |
| Read-only postchecks  | Separate private-password/verify-full/TLS 1.3 connection; exactly the three documented read-only files, each BEGIN READ ONLY/local settings/ROLLBACK. Exit **0**, no diagnostics, completed **03:36:56Z / 09:21:56 Nepal time**                                                                                                                                                                                      |

Actual ledger verification:

- `supabase_migrations` and its ordinary `schema_migrations` table owned by postgres; owner-only direct ACLs, no PUBLIC/API schema/table grants. Every checked anon/authenticated/service_role schema USAGE/CREATE, table privilege and column SELECT/INSERT/UPDATE/REFERENCES is false. RLS disabled/not forced as expected for this internal ledger, no unexpected column grants/triggers/policies.
- Exactly three columns in reviewed order/types/nullability, one validated `PRIMARY KEY (version)` and one valid/ready unique primary-key index; no other relation in that schema.
- Exactly **one row**, version **202610200001**, name **identity**, one text-array element/dimension with lower/upper bounds 1, **6,918 UTF8 bytes**, source SHA-256 **d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1**. SQL was hashed as data, never returned or executed.
- Entire identity postcheck equals its pre-write result except the expected `migration_history_exists: false -> true`. Identity table/function/policy/grant/configuration metadata, extensions and six managed events unchanged. Auth users/Storage objects/buckets remain absent at this snapshot.

Sanitized ignored evidence prefix: `test-results/ghumne-read-only/ledger-execution-20261022T033618Z-*` (status, ledger-post, post001, results and native output/diagnostics); fresh guard prefix `ledger-preexecute-20261022T033307Z-*`. Apply-output SHA-256 **61661907ae0b3dce965886c08b634518c949f1b4d5cd708054667097e51d60a9**; post-output SHA-256 **6d27a41732a0d40b689b101cff20689f9e99b8839340564097a9762518142b7f**. No password or raw private record/stored SQL contents captured.

**State: 1/9 application migrations applied and 1/9 recorded; 0/210 pgTAP.** Bookkeeping is not a second application migration. No 001 replay, 002–009, role/extension creation, signup/RLS write test/fixture, settings/credentials/billing/deployment or other-project change occurred. No further hosted write is authorized. Runtime Auth/RLS/API/pricing, CLI runtime recognition and recovery remain unverified; the original encrypted archive remains pre-001/account-bound/unrestored. Do not use CLI push, replay or repair to validate this successful result. Any later migration/test needs its own review and authorization.

## Exact file and bounded effects

File: [plans/001-native-ledger-after-apply.sql](plans/001-native-ledger-after-apply.sql).

SHA-256: **ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f**.

The unchanged file is 9,328 bytes and has 11 outer SQL statements. Offline parsing confirms its only INSERT targets `supabase_migrations.schema_migrations` and contains three literal values: version, name and exact migration source. The source is one 6,918-byte, LF-only text-array element with SHA-256 **d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1**. Its CREATE/INSERT/BEGIN/COMMIT text is data, not executable statements in this operation. No EXECUTE, function call that runs SQL, migration replay, repair/upsert/delete or other version is present.

| Effect              | Exact expected result                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transaction         | BEGIN; SET LOCAL search_path=pg_catalog, lock_timeout=5s, statement_timeout=30s; pre-DDL guard; explicit COMMIT                                                                                                           |
| Guard               | Existing postgres database/operator, PostgreSQL 17, no history schema, five named RLS tables/five named private helpers and enabled Auth bootstrap trigger; division-by-zero stops on mismatch                            |
| Schema              | Create `supabase_migrations`, owned by existing operator postgres; revoke all from PUBLIC/anon/authenticated/service_role                                                                                                 |
| Table               | Create `supabase_migrations.schema_migrations`, owner postgres; version text NOT NULL PRIMARY KEY, statements text[] nullable, name text nullable; no defaults or extra application columns                               |
| Permissions         | Revoke all API/PUBLIC table rights; owner retains normal ownership. RLS remains disabled on this internal table, as in the standard CLI structure; protection is schema/table/column permissions and lack of API exposure |
| One row             | version `202610200001`, name `identity`, statements ARRAY[exact complete source]; exactly one array dimension/element, lower/upper bound 1                                                                                |
| Automatic internals | Primary-key index plus normal PostgreSQL catalog/row-type/TOAST internals; no other application table/function/policy or explicit trigger                                                                                 |
| Excluded            | No database roles, extensions, seed_files table, API/settings changes, Auth/Storage/business record changes, 001 replay, 002–009 or fixtures                                                                              |

The guard is structural: it does not independently prove project identity or execution of exact 001. The verified connection, pinned source and acknowledged 001 COMMIT receipt supply that evidence. The file intentionally has no IF NOT EXISTS or ON CONFLICT workaround. Any existing history schema is a stop, even if its table is empty or absent. Normal Supabase DDL event watchers may run/notify schema cache; do not disable them.

## Actual evidence and remaining limits

- **Committed 001:** 2026-10-21 **22:43:58 Nepal time**; native psql exit 0 and COMMIT acknowledged. [Execution receipt](MIGRATION_001_EXECUTION_PLAN.md#migration-001-completed--2026-10-21).
- **Earlier preparation inspection:** 2026-10-21 **17:13:31Z / 22:58:31 Nepal time**, exit 0/no diagnostics, pinned verify-full connection/TLS 1.3, PostgreSQL 17.11/UTF8/postgres. Four explicit read-only transactions ended in ROLLBACK. At that snapshot post-001 metadata/policy/constraint definitions matched, history was absent, selected Auth/Storage records were absent and the required privileges/core SHA-256 function were available. Fresh 22 October preconditions and completed postchecks are recorded above.
- **Local checks:** exact bookkeeping/source hashes, outer statement/transaction/target/literal review, **43 focused tests**, complete offline SQL/PLpgSQL parsing, strict TypeScript, targeted zero-warning lint and formatting passed during preparation. All three command examples syntax-parsed without execution at that stage. The newly authorized ledger write and read-only postquery have now actually run once, as recorded above.
- **Evidence boundaries:** the earlier snapshot was explicitly refreshed before execution. Neither snapshot proves continuing emptiness, disposable status or freedom from future external activity. No startup read-only setting is trusted; `default_transaction_read_only` was previously off. Every inspection used explicit read-only transactions.
- **Still unverified:** runtime Auth/RLS/API/pricing, hosted CLI behavior and any restore. Original account-bound encrypted backup is pre-001 and has never been restored; no managed scheduled backup or spare Free-project slot. The separate bookkeeping authorization is complete and grants no future write. No backup export/restore/settings/billing/other-project action occurred.

Ignored sanitized evidence: `test-results/ghumne-read-only/ledger-preparation-20261021T171224Z-{status,post001,ledger-pre,results}.json` and native metadata output/error files. No stored SQL, credentials or private record contents returned by this review.

## CLI compatibility: source review, not a hosted CLI test

The pinned [Supabase CLI 2.121.0 history source](https://raw.githubusercontent.com/supabase/cli/v2.121.0/apps/cli/src/command-internal/migration-history.ts) defines the same version text primary key, statements text[] and name text, reads applied versions, and fetches source arrays. Its provisioned-table probe recognizes these columns. The existing 12-digit version is accepted by the [numeric version parser](https://raw.githubusercontent.com/supabase/cli/v2.121.0/apps/cli/src/command-internal/migration-timestamp.format.ts); 14-digit calendar formatting is not a requirement for recognition. A one-element text array is valid for those read paths.

Inference from that code: once exactly version 202610200001 is recorded, an 001-only local snapshot should have no pending version, while the complete checkout still has eight pending versions 002–009. This has not been tested against the hosted CLI. History is not a schema-content checksum or security certificate; keep the exact applied source immutable.

Local package metadata reports CLI 2.121.0. A fresh `--version` invocation failed because it attempted to write a local `.supabase/telemetry.json` temporary file outside the writable workspace (EPERM). No hosted CLI connection ran, and no settings/permissions workaround was made. Native psql preparation succeeded independently. Do not escalate CLI telemetry access or claim current runtime CLI verification. Re-review any different CLI version/operator/connection path before use; token-based resolution may create a role and is excluded here. CLI repair, push, seed, fetch/replay, reset and other migration operations are not authorized by this packet.

## Reviewed probes and expected verification

| File                                             | SHA-256                                                            | Use                                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `preflight/hosted-001-ledger-pre-read-only.sql`  | `7a91f7df0c3812b48accf502699a80b75695537182410f7e5fa46f4eb31d54c8` | Catalog-only before bookkeeping; require history schema/table/relations absent and expected post-001 footprint |
| `preflight/hosted-001-ledger-post-read-only.sql` | `626fb4637e48631b6c3912bdea95f3d8448832b7a7c379e48838a810c0a94505` | Only after approved ledger creation; structure/ACLs/row-count/source-hash metadata, never source SQL output    |
| `preflight/hosted-001-post-read-only.sql`        | `32eab89500d6e9df2c2a8513ff2a40d188146c79eb3a197ca242aea68e027587` | Existing identity metadata/configuration; unchanged except history_exists becomes true after bookkeeping       |
| `preflight/hosted-data-presence-read-only.sql`   | `5a9d639ce181f961eafa1eaee43cdd3fee69983a0c53baf1f3b5dbdb7fa0c488` | Bounded Auth/Storage presence only                                                                             |

After an approved successful COMMIT require:

1. Exactly the ledger ordinary table and its one valid/ready primary-key index in its schema; owner postgres, three exact column types/order/nullability, primary key `(version)`, no application triggers/policies or unexpected column grants.
2. Schema/table ACLs owner-only; effective anon/authenticated/service_role schema USAGE/CREATE, all table privileges and SELECT/INSERT/UPDATE/REFERENCES on every column false. RLS disabled/not forced and not filtering the operator. Unexpected inherited/PUBLIC access is a stop, not a reason to grant more permissions.
3. Total history rows=1; expected-version rows=1; name identity; statement_elements=1; array_dimensions=1, array_lower=1, array_upper=1; source_utf8_bytes=6918; source_sha256=d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1. Core [SHA-256/encoding functions](https://www.postgresql.org/docs/17/functions-binarystring.html) hash text without executing it or installing pgcrypto.
4. Identity metadata, permissions, operational rows, managed events/extensions and approved absence/presence findings unchanged; the expected identity-postquery history flag becomes true. No raw private records returned. NULL/error is unknown, not zero or a pass.

## Historical reviewed Windows procedure — completed once; DO NOT RERUN

The write invocation below has now run successfully once under separate explicit approval. Read-only guard/postcheck examples describe that procedure. Keep the actual outcome above authoritative; no future write is authorized by retaining these commands.

Use a trusted Acer PowerShell console, ordinary inline commands and the native private password prompt. No credential in arguments, environment, files, transcript or chat; do not start a transcript/debug trace. Keep verify-full and the pinned CA. No login/link/token/resolver, SET ROLE, Docker/WSL, wrapper transaction, CLI discovery or wildcard.

### Setup and read-only guards

This block prepares variables, checks local files and opens only an explicit read-only connection. Do not run the later write block without its separate approval. Refresh the additional policy/constraint metadata block in the original execution plan if evidence is stale or changed. Confirm the quiet window and owner impact assessment before the write.

```powershell
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$ErrorActionPreference = 'Stop'
$ghumneLedgerPsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$ghumneLedgerFile = 'C:\Users\Acer\Desktop\CODE\GhumneAd\supabase\plans\001-native-ledger-after-apply.sql'
$ghumneLedgerConn = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_001_ledger'
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count) { throw 'Review PG overrides; stop.' }
$ghumneLedgerVersion = & $ghumneLedgerPsql --version
if ($LASTEXITCODE -ne 0 -or $ghumneLedgerVersion -notmatch '\(PostgreSQL\) 18\.4$') { throw 'Client changed.' }
$ghumneLedgerPins = @(
  @{Path=$ghumneLedgerFile;Sha='ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f'},
  @{Path='supabase/migrations/202610200001_identity.sql';Sha='d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1'},
  @{Path='C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt';Sha='700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7'},
  @{Path='supabase/preflight/hosted-001-ledger-pre-read-only.sql';Sha='7a91f7df0c3812b48accf502699a80b75695537182410f7e5fa46f4eb31d54c8'},
  @{Path='supabase/preflight/hosted-001-ledger-post-read-only.sql';Sha='626fb4637e48631b6c3912bdea95f3d8448832b7a7c379e48838a810c0a94505'},
  @{Path='supabase/preflight/hosted-001-post-read-only.sql';Sha='32eab89500d6e9df2c2a8513ff2a40d188146c79eb3a197ca242aea68e027587'},
  @{Path='supabase/preflight/hosted-data-presence-read-only.sql';Sha='5a9d639ce181f961eafa1eaee43cdd3fee69983a0c53baf1f3b5dbdb7fa0c488'}
)
foreach ($ghumneLedgerPin in $ghumneLedgerPins) {
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneLedgerPin.Path).Hash -ne $ghumneLedgerPin.Sha) { throw 'Pinned file changed; stop.' }
}
npm.cmd run supabase:dev:check -- --planned
if ($LASTEXITCODE -ne 0) { throw 'Offline target guard failed.' }
& $ghumneLedgerPsql -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneLedgerConn --command '\conninfo' --file 'supabase/preflight/hosted-001-post-read-only.sql' --file 'supabase/preflight/hosted-001-ledger-pre-read-only.sql' --file 'supabase/preflight/hosted-data-presence-read-only.sql'
if ($LASTEXITCODE -ne 0) { throw 'Read-only guard failed; no write.' }
```

Inspect the complete results and dated execution receipt; require the actual state above. Existing history schema/table, changed identity objects, unexpected records/permissions, wrong target/TLS/operator, a missing result, error or stale/uncertain quiet window means STOP. The project-specific authenticated user and pinned host/TLS are identity controls; SQL labels alone are not. Do not use read-only startup options as a guard.

### Single held write — requires explicit file/hash/target approval

This exact invocation completed once after fresh guards and separate approval. Its local timeouts were **5 seconds lock / 30 seconds statement**, distinct from the earlier 001 migration's 60-second session setting. Its BEGIN/COMMIT defined the transaction; no wrapper or other file was appended. **Do not execute this record again.**

```powershell
# Historical approved write; already committed. DO NOT RERUN.
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneLedgerFile).Hash -ne 'ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f') { throw 'Bookkeeping changed.' }
& $ghumneLedgerPsql -X --password --set=ON_ERROR_STOP=1 --dbname $ghumneLedgerConn --file $ghumneLedgerFile
if ($LASTEXITCODE -ne 0) { throw 'Stop. Inspect read-only; do not retry.' }
```

Expected: BEGIN, three SET acknowledgements, guard result 1, CREATE SCHEMA, REVOKE, CREATE TABLE, REVOKE, INSERT 0 1 and explicit COMMIT; native exit 0. Save nonsecret output/exit/UTC/hash evidence. Exit 0 alone is insufficient without COMMIT acknowledgement and postchecks. No history repair/cleanup or migration application follows automatically.

### Read-only verification after confirmed COMMIT

This read-only verification command completed once after COMMIT; the resulting table/row/permission/source-hash evidence is recorded above. It is retained as an execution record. Every file started BEGIN READ ONLY and ended ROLLBACK.

```powershell
& $ghumneLedgerPsql -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneLedgerConn --command '\conninfo' --file 'supabase/preflight/hosted-001-ledger-post-read-only.sql' --file 'supabase/preflight/hosted-001-post-read-only.sql' --file 'supabase/preflight/hosted-data-presence-read-only.sql'
if ($LASTEXITCODE -ne 0) { throw 'Postcheck failed; stop without further writes.' }
```

Review every expected result above. The existing minimal `hosted-history-read-only.sql` can also report count/version/name after the table exists, but does not replace structure/privilege/source-hash verification. Stop after verification; no CLI push or later migration is part of approval.

## Failure, duplicate and uncertain-COMMIT handling

| Situation                                                                                 | Required response                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Guard division-by-zero before DDL                                                         | STOP. Read-only target/catalog inspection; no schema deletion, IF NOT EXISTS patch, repair or automatic retry                                                                                               |
| SQL/permission/timeout before COMMIT                                                      | ON_ERROR_STOP exits; this file's uncommitted DDL/row ordinarily roll back when its connection closes. Preserve output; confirm actual state read-only. Migration 001 stays committed                        |
| Disconnect/cancel/exit without clear COMMIT                                               | Treat ledger status as unknown. Use the pre-read-only catalog query first. If table exists and is compatible, inspect with the postquery. Never infer rollback from an exit code or rerun to discover state |
| Correct ledger already present                                                            | Do not run this file again. Guard rejects any existing schema and PK prevents duplicate version. Verify exact row/hash/permissions read-only; report already recorded and stop                              |
| Partial schema, wrong/extra version, wrong name/source hash, ACL drift or postcheck error | Freeze all migration/CLI actions. Prepare a separately approved correction; no delete, truncate, upsert, repair, reset, restore or business migration here                                                  |
| Successful bookkeeping                                                                    | It records prior application; it does not rerun or undo 001. A later bookkeeping failure cannot roll back 001's earlier COMMIT. Stop before any additional write                                            |

No automatic retry or ledger repair is provided. Keep the immutable source, existing archive/manifest/profile and both receipts. No successful restore or runtime security claim follows from these checks.

## Approval completed; next boundary

The owner explicitly approved this exact file/hash/target and its 5-second lock/30-second statement local limits; the guarded write and documented read-only verification completed successfully. **Do not request or execute duplicate bookkeeping. Stop before every further hosted write.** A later migration or runtime fixture/test requires a separately reviewed concrete file/scope/target and new authorization; none was prepared for automatic execution here. No 001 replay, 002–009, role/extension, signup, RLS write test, fixture, settings or other-project change is included.
