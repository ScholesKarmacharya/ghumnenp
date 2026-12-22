# Migration 001: Windows read-only planning procedure

Target **enyfguwoqhcprqeuhain**, Session pooler, port **5432**, database **postgres**, username **postgres.enyfguwoqhcprqeuhain**. Prepared 2026-10-21. **No hosted database/ledger/role/credential/settings write is authorized. No migration SQL will be sent to PostgreSQL.**

The owner supplied the exact host **aws-0-ap-northeast-1.pooler.supabase.com**. It is pinned below with username **postgres.enyfguwoqhcprqeuhain**. No password belongs in chat or a connection argument. **TLS and both authorized read-only database checks now pass**, using the downloaded public certificate found at **C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt**. The supplied leaf name ghumne-ca.crt was absent; only the supplied Supabase folder was inspected to locate the actual certificate. No certificate was installed or trust setting changed. Actual results are recorded below; no migration or database-changing test ran.

This procedure uses native **psql** reads and a PowerShell inventory comparison. Its result is **not output from `supabase db push --dry-run`**, does not execute/compile migration SQL, and does not validate pricing/RLS/recovery. The previous linked CLI dry run may mint a temporary role, so it is excluded from the current permission. [Pinned CLI side effects](https://github.com/supabase/cli/blob/v2.121.0/apps/cli/src/commands/db/push/SIDE_EFFECTS.md).

## Prerequisites and password handling

- Native client found and version-checked: **C:\Program Files\PostgreSQL\18\bin\psql.exe**, output **psql (PostgreSQL) 18.4**. No PostgreSQL17 client was found in PATH, standard17 paths or PostgreSQL installation registry entries. The owner explicitly approved the existing18.4 client for these PG17-server reads. PostgreSQL recommends newer psql for servers of the same/older major version; these files use SQL and no version-sensitive backslash commands. No software/server was installed or started. [psql compatibility documentation](https://www.postgresql.org/docs/18/app-psql.html#APP-PSQL-NOTES).
- The **actual Session pooler hostname** and an existing trusted CA certificate file appropriate to that pooler's TLS chain. Obtain/verify certificate material through official Supabase guidance; a direct-database certificate is not assumed suitable for the pooler. Do not import arbitrary certificates or weaken `verify-full`. Certificate/hostname errors are stop conditions. [PostgreSQL TLS verification](https://www.postgresql.org/docs/17/libpq-ssl.html).
- Know the existing database password privately. Each `psql --password` invocation prompts without echo. Passwords are never placed in a PowerShell variable, environment variable, URL, argument, source file or saved credential file. Do not use terminal transcription, screen recording, debug tracing, `Tee-Object` or output redirection while entering a secret. No password rotation/token creation is part of this procedure.
- Use a trusted interactive PowerShell console. The agent's current policy blocks `.ps1` execution. The blocks below are ordinary commands to review and enter individually; they do not call a `.ps1`, `Invoke-Expression`, policy override or execution-policy change. Respect any managed local restrictions; stop if your environment disallows the commands.

## 1. Local checks only — no password or network

Run all blocks in the same console. Values below are nonsecret. A new console requires repeating the checks.

```powershell
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$ErrorActionPreference = 'Stop'
$ghumneRef = 'enyfguwoqhcprqeuhain'
$ghumneUser = 'postgres.' + $ghumneRef
$ghumneFirstFile = '202610200001_identity.sql'
$ghumneFirstHash = 'd144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1'
$ghumneStagedFile = Join-Path (Get-Location) ('test-results/ghumne-first-migration/supabase/migrations/' + $ghumneFirstFile)
$ghumneSourceFile = Join-Path (Get-Location) ('supabase/migrations/' + $ghumneFirstFile)
$ghumneSqlHashes = @{
  'hosted-summary-read-only.sql' = '0e833ed417caf31df1d79a8991fda6223bf67b7df02afa211c517d7137f4389f'
  'hosted-data-presence-read-only.sql' = '5a9d639ce181f961eafa1eaee43cdd3fee69983a0c53baf1f3b5dbdb7fa0c488'
}
foreach ($ghumneFile in @($ghumneSourceFile, $ghumneStagedFile)) {
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneFile).Hash -ne $ghumneFirstHash) { throw 'Migration hash changed; stop.' }
}
foreach ($ghumneSqlName in $ghumneSqlHashes.Keys) {
  $ghumneSqlFile = Join-Path (Get-Location) ('supabase/preflight/' + $ghumneSqlName)
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneSqlFile).Hash -ne $ghumneSqlHashes[$ghumneSqlName]) { throw 'Read-only query changed; stop for safety review.' }
}
npm.cmd run db:first:check -- --check-planned
if ($LASTEXITCODE -ne 0) { throw '001-only stage/all-source manifest check failed.' }
npm.cmd run supabase:dev:check -- --planned
if ($LASTEXITCODE -ne 0) { throw 'Wrong or unreviewed Ghumne target.' }
```

Expected local messages (these guards actually passed in the agent's review):

```text
Offline first-migration snapshot verified: 001 only; no SQL executed.
Migration SHA-256: d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1
Offline development target check passed. No connection opened.
```

## 2. Nonsecret connection setup — no hosted request yet

Replace no source files. Use the owner-confirmed host and approved existing client; enter **C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt** at the public CA path prompt. Do **not** enter a password there. No PATH or machine trust-store change is needed. Verified CA file SHA-256: **700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7**; stop for review if its bytes change. It is a public Supabase Root 2021 CA certificate, valid through 2031-04-26.

```powershell
$ghumneHost = 'aws-0-ap-northeast-1.pooler.supabase.com'
if ($ghumneHost -cne 'aws-0-ap-northeast-1.pooler.supabase.com') { throw 'Only the owner-confirmed Ghumne pooler host is allowed.' }
$ghumnePsqlPath = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$ghumnePsql = Get-Command $ghumnePsqlPath -CommandType Application
if ([IO.Path]::GetFileName($ghumnePsql.Source) -ine 'psql.exe') { throw 'Native psql.exe required.' }
$ghumneClientVersion = @(& $ghumnePsql.Source --version)
if ($LASTEXITCODE -ne 0 -or ($ghumneClientVersion -join '') -notmatch '^psql \(PostgreSQL\) 18\.4(?:\s|$)') { throw 'Expected the owner-approved psql18.4 client; stop on an unexpected version.' }
$ghumnePgOverrides = @(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' })
if ($ghumnePgOverrides.Count -gt 0) { throw 'Inherited PG* overrides need review. Stop; do not change settings to work around this.' }
$ghumneCa = Get-Item -LiteralPath (Read-Host 'Existing trusted CA certificate file appropriate to this pooler')
if ($ghumneCa.PSIsContainer -or $ghumneCa.PSProvider.Name -ne 'FileSystem' -or $ghumneCa.FullName -match '[\r\n]') { throw 'Trusted local CA file required.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneCa.FullName).Hash -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'Reviewed CA bytes changed; stop.' }
$ghumneCaEscaped = $ghumneCa.FullName.Replace('\', '\\').Replace("'", "\'")
$ghumneConn = "host=$ghumneHost port=5432 dbname=postgres user=$ghumneUser sslmode=verify-full sslrootcert='$ghumneCaEscaped' connect_timeout=10 options='-c default_transaction_read_only=on' application_name=ghumne_001_readonly_plan"
$ghumneReadArgs = @('-X', '--password', '--quiet', '--tuples-only', '--no-align', '--set=ON_ERROR_STOP=1', '--dbname', $ghumneConn)
```

The explicit connection contains no password. `-X` ignores startup scripts; each fixed `--file` is noninteractive, so no query history is saved. `--password` uses the native private prompt. Startup requests read-only mode, but the subsequent dependency query actually reports default_transaction_read_only=off. Do not count this requested startup option as an effective protection on this pooler. Each reviewed SQL file explicitly begins READ ONLY, uses local timeouts/search path and rolls back; transaction_read_only=on was observed. Session controls do not alter hosted project/role/database settings. A pooler that rejects startup options must be reviewed; do not retry with the read-only/TLS safeguards removed. [psql options](https://www.postgresql.org/docs/17/app-psql.html), [read-only transactions](https://www.postgresql.org/docs/17/sql-set-transaction.html).

## 3. Read-only identity/catalog check — private password prompt

```powershell
$ghumneSummaryFile = Join-Path (Get-Location) 'supabase/preflight/hosted-summary-read-only.sql'
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneSummaryFile).Hash -ne $ghumneSqlHashes['hosted-summary-read-only.sql']) { throw 'Summary query changed.' }
$ghumneSummaryRows = @(& $ghumnePsql.Source @ghumneReadArgs --file $ghumneSummaryFile)
if ($LASTEXITCODE -ne 0 -or $ghumneSummaryRows.Count -ne 1) { throw 'Read-only summary failed; stop.' }
$ghumneSummary = $ghumneSummaryRows[0] | ConvertFrom-Json
if ($ghumneSummary.context.database_name -ne 'postgres' -or $ghumneSummary.context.session_user -ne 'postgres' -or $ghumneSummary.context.current_user -ne 'postgres' -or $ghumneSummary.context.transaction_read_only -ne 'on' -or $ghumneSummary.context.postgres_17_or_later -ne $true) { throw 'Unexpected database/operator/read-only context; stop.' }
$ghumneSummary | ConvertTo-Json -Depth 24
if ($ghumneSummary.migration_history_exists -or $ghumneSummary.potential_migration_conflicts.private_schema_already_exists -or @($ghumneSummary.application_relations).Count -gt 0 -or @($ghumneSummary.application_functions).Count -gt 0 -or @($ghumneSummary.rls_policies | Where-Object { $_.schema_name -in @('public', 'private') }).Count -gt 0) { throw 'Existing history/private/application objects require review; no first-migration plan accepted.' }
if ($ghumneSummary.presence_check.catalog_prerequisites_met -ne $true) { throw 'Presence-read prerequisites unknown/false; stop.' }
```

**Pause and review the summary before the next block.** Require trusted Auth/Storage owners (expected supabase_auth_admin / supabase_storage_admin), ordinary local tables/no inheritance, readable schemas/tables and RLS not active for the established operator. Review the six managed event-trigger identities/tags/owners, any additional Auth hooks, API role memberships/schema privileges and creator-specific default ACLs. Unexpected owners/hooks/grants or a changed PostgreSQL version require review, not grants/role switches/RLS disabling. Do not bypass RLS. Reconfirm the dashboard still exposes only public/graphql_public, with private excluded; SQL session GUCs alone cannot establish that hosted list.

Identity evidence is the **owner-confirmed Connect panel**, exact pooler host, pinned username **postgres.enyfguwoqhcprqeuhain** and TLS verification, plus read-only server context. `current_database()='postgres'`, server role `postgres` and the SQL expected-reference label are not independent project-reference proofs on a shared pooler. Hostname/port/database/username substitutions or certificate failures stop the workflow.

## 4. Reviewed presence read, then local 001-only inventory plan

Only after the manual metadata review above, run the second native password prompt using the same existing password. These are separate read snapshots; avoid concurrent schema/role/signup changes. Recheck if context changes.

```powershell
$ghumnePresenceFile = Join-Path (Get-Location) 'supabase/preflight/hosted-data-presence-read-only.sql'
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumnePresenceFile).Hash -ne $ghumneSqlHashes['hosted-data-presence-read-only.sql']) { throw 'Presence query changed.' }
$ghumnePresenceRows = @(& $ghumnePsql.Source @ghumneReadArgs '--field-separator=|' --file $ghumnePresenceFile)
if ($LASTEXITCODE -ne 0 -or $ghumnePresenceRows.Count -ne 1 -or $ghumnePresenceRows[0] -notmatch '^[tf]\|[tf]\|[tf]$') { throw 'Presence result unknown; stop.' }
if ($ghumnePresenceRows[0] -ne 'f|f|f') { throw 'Records are present; important-data/recovery review required. No fixture or application allowed.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneSourceFile).Hash -ne $ghumneFirstHash -or (Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneStagedFile).Hash -ne $ghumneFirstHash) { throw '001 bytes changed; stop.' }
npm.cmd run db:first:check -- --check-planned
if ($LASTEXITCODE -ne 0) { throw 'Target/stage/manifest changed; stop.' }
[ordered]@{
  planner = 'native-psql-read-only-inventory; NOT Supabase CLI dry-run output'
  project_ref = $ghumneRef
  host = $ghumneHost
  port = 5432
  database = 'postgres'
  username = $ghumneUser
  server_context = $ghumneSummary.context
  migration_history_exists = $false
  presence = $ghumnePresenceRows[0]
  pending_migrations = @($ghumneFirstFile)
  sha256 = $ghumneFirstHash
  migration_sql_executed = $false
  supabase_cli_executed = $false
  hosted_write_operations_executed = $false
  safe_to_apply = $false
  recovery = 'Unverified; no data-loss or recovery acceptance inferred.'
} | ConvertTo-Json -Depth 12
Write-Host 'STOP. Separate explicit approval is required before any hosted write.'
```

Expected conditions on a future rerun: read-only context `on`, postgres database/operator, no application objects/private schema/history, trusted metadata, and native presence output `f|f|f`. These conditions were also observed in the completed run below. The inventory must list only `202610200001_identity.sql` with the pinned hash and all migration/write flags false. Any error, mismatch, unexpected row or record presence stops planning. Do not interpret a failed query as empty data.

## Is this genuinely read-only? What remains at risk?

The executed SQL was only the two pinned, AST-reviewed files: catalog SELECTs and three limited presence probes inside READ ONLY/ROLLBACK. No migration file, pgTAP, extension/role/ledger DDL, Management API or Supabase login/link command was invoked. The plan JSON was computed locally. Passwords stayed in the native prompt/process memory; no credential/configuration storage was changed. Standard server connection/query logs may exist; no credential or business record was deliberately returned.

This is an **inventory plan**, not a Supabase CLI transcript or migration execution/compilation test. It does not prove ownership of all other-schema data, runtime RLS, SQL semantic success, signup behavior or restorability. Current snapshot absence is not a disposable classification or data-loss consent. After an eventual separately approved CLI apply, standard migration-ledger initialization/entry would itself be a write requiring approval; it is not part of this procedure.

Free has no managed scheduled backup/timestamp. No verified manual archive or tested restore exists. Important settings can still include Auth providers/redirects/SMTP, API exposure/search path/default grants, managed hooks, integrations and platform secrets; existing source/hash/catalog notes do not restore all of them. 001 is additive but changes Auth signup behavior and API-reachable identity tables; post-COMMIT/history divergence, concurrent new records, owner privileges and availability remain risks. No recovery acceptance is inferred. Do not automatically reset/drop/replay/repair history, change credentials/settings, run fixtures or apply 001–009.

**Actual execution record, updated 2026-10-21:** actual host supplied and psql18.4 found/version-checked outside PATH; user approved its use. Default `%APPDATA%\postgresql\root.crt` and relevant PG* overrides are absent. The pgAdmin certifi public bundle failed with **SELF_SIGNED_CERT_IN_CHAIN**. The owner then downloaded a public certificate: the supplied ghumne-ca.crt path was absent, but prod-ca-2021.crt was found in that same supplied folder. Its CA/validity checks pass. Retesting the exact pooler with that CA, SNI/hostname checks and rejectUnauthorized enabled succeeded with **TLSv1.3**; peer CN **\*.pooler.supabase.com**, issuer **Supabase Intermediate 2021 CA**, peer expiry **2030-03-11**. Both probes sent only SSLRequest/TLS data, **no database StartupMessage/login/password or SQL**. This establishes pooler transport trust, not tenant/database contents or runtime security. No default-root file, SSL mode, hosted enforcement setting, credential or trust store was changed.

Native psql subsequently executed the pinned catalog and, after metadata review, the pinned presence file in separate visible private-password consoles. Both exited **0**, using `-X --password`, `sslmode=verify-full`, the explicit CA, a requested startup option and each file's effective READ ONLY/ROLLBACK boundary. `--output` saved only query metadata/booleans in ignored test-results/ghumne-read-only; stdout/stderr and password input were not redirected or transcribed. This is psql query-output handling, not password logging. [Native psql options](https://www.postgresql.org/docs/18/app-psql.html).

The first native process was interrupted (**-1073741510 / 0xC000013A**) with empty query output. The owner requested another terminal, so the same guarded catalog prompt was reopened. This is not an authentication failure diagnosis or successful SQL result. Do not infer empty database contents from an empty local output file.

A subsequent presence-launch hash guard stopped locally before connection because its documented expected hash had a transcription error (63 characters). Re-read the complete unchanged query and corrected the documentation to its actual 64-character SHA-256 **5a9d639ce181f961eafa1eaee43cdd3fee69983a0c53baf1f3b5dbdb7fa0c488**. No SQL file changed and no failed guard was bypassed. The corrected guarded presence run then succeeded.

**Observed database results:** PostgreSQL **17.11**, database/session/current user **postgres**, transaction_read_only **on**. No public/private application relation/function/policy, private schema, migration ledger or Auth signup hook. Auth/Storage are trusted ordinary tables with no inheritance; existing operator can read them and RLS is not active for that operator. Existing postgres/service_role have BYPASSRLS, while anon/authenticated do not; no role/RLS/grant change was made. These are operator inventory reads, not API-user security tests. Required schema/public CREATE, Auth REFERENCES/TRIGGER, auth.uid/language privileges and core UUID availability all true. Six expected supabase_admin event triggers are enabled with expected functions/tags. Public defaults give broad API grants; 001's transactional revokes remain necessary. btree_gist1.7/pgtap1.3.3 available, neither installed. Hosted Data API exposure remains owner-confirmed, not proved by the null session API-schema GUC.

Actual presence output, in auth.users / storage.objects / storage.buckets order:

```text
f|f|f
```

**Completed local inventory:** only `202610200001_identity.sql`, unchanged source/staged approved hash; no CLI dry run, migration SQL, extension, role, ledger or settings write. Actual nonsecret artifacts: `test-results/ghumne-read-only/catalog-20261021-191241.json`, `presence-20261021-191554.txt`, `001-inventory-20261021-191638.json`. Source/all-nine/config manifest and planned target guards pass after both reads. The plan deliberately reports safe_to_apply=false: recovery is unverified/unaccepted, no write approval exists and runtime semantics/RLS/signup behavior remain untested. Snapshot absence in three tables does not establish whole-database emptiness/disposability or protect other-schema/settings/secrets/future records.

Earlier guarded Auth-settings GET remains separate API-connectivity evidence. The prior script-file attempt was policy-blocked; no policy change or script-mode execution pass is claimed. The final handoff remains ordinary inline commands. **Planning is complete; stop before every hosted write.** Subsequent dependency/settings inspection and final NO-GO assessment are in [the execution plan](MIGRATION_001_EXECUTION_PLAN.md). Actual default_transaction_read_only=off overrides the earlier assumption about the startup option; explicit per-file READ ONLY remains the verified SQL boundary.
