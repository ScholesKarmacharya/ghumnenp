# Pre-001 recovery validation: Windows, no Docker or WSL

**Status update — 2026-10-21:** the owner explicitly accepted the documented untested-recovery limitation for the exact 001 operation. Fresh guards passed; migration 001 committed successfully at **16:58:58Z / 22:43:58 Asia/Katmandu** and read-only metadata postchecks passed. This supersedes older missing-authorization/migration-NO-GO statements below for 001 only. **RecoveryVerified=false; no restore test occurred.** The encrypted archive remains the original pre-001 snapshot. No recovery project, restore, role/settings change or other hosted write is authorized. [Actual execution and remaining approval boundary](MIGRATION_001_EXECUTION_PLAN.md#migration-001-completed--2026-10-21).

## Current restriction and available decision — 2026-10-21

The local feasibility review is complete: official native17.11Windows package metadata/published checksum were identified without downloading/installing it, but no verified Vault0.3.1Windows binary/build path exists for a faithful local Supabase restore. This remains impractical for the current scope. **Do not execute the older conditional local setup/restore commands retained below.**

The owner now confirms **ghumne / enyfguwoqhcprqeuhain**, Tokyo/ap-northeast-1, platform PostgreSQL17.11.0.003/Auth2.1910/PostgREST14.18, ScholesKarmacharya's Org/FREE, two active Free-project limit reached and **no available capacity**. This replaces the previous pending capacity/region findings. No independent dashboard refresh is claimed. **Do not create a recovery project, pause/delete/transfer another project, change roles/billing/settings, install a server or restore anything.**

Backup integrity/CurrentUser decryption/ACL/hash/38table-entry checks below remain completed evidence, not a restore. Repeating them would not validate platform recovery. The safest currently available strategy is to preserve the encrypted source/archive manifest/profile and current baseline, keep application onboarding/live reads off, and wait unless the owner explicitly approves the bounded development risk of001without a tested restore. Forward correction after a committed defect is only a possible separately approved response; no reliable recovery or rollback time is verified. A same-account encrypted copy is not independently portable recovery. Platform settings/secrets/global roles/memberships/external Storage/Vault key coverage remain outside the confirmed restore evidence.

**Technical001review is ready with preconditions; execution remains NO-GO pending informed, exact001-only approval and fresh explicit READ ONLY baseline/quiet-window review.** A restore test is not falsely marked passed or silently waived. If guaranteed recovery is required, defer001rather than bypass quota or use the current project as a destructive test target. The [consolidated execution packet](MIGRATION_001_EXECUTION_PLAN.md#current-consolidated-decision--2026-10-21) is the source of truth for risk severity, exact effects, step order, postchecks, failure handling and three separate approval scopes.

Reviewed 2026-10-21. **NO-GO for verified recovery and migration001. No disposable environment or restore is authorized or has been created/run.** The only existing hosted target is Ghumne development **enyfguwoqhcprqeuhain**; it must never be a restore-test destination. This document prepares commands, not permission to execute them.

## Actual evidence, separated from planned behavior

| Evidence                                 | Observed result                                                                                                                                                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Existing encrypted backup                | `C:\Users\Acer\Documents\Supabase\GhumneBackup-20261021T142416Z\ghumne-pre001.dump.dpapi`                                                                                                                                      |
| Backup snapshot                          | Server17.11; pg_dump18.4; 2026-10-21T14:25:14.6644049Z; raw379,581bytes                                                                                                                                                        |
| Encrypted SHA-256, rechecked this review | `824639fee9e3031b5aa8dbc9216fbaa904f050895760ee7d790935194b026e4c`                                                                                                                                                             |
| In-memory decrypted SHA-256, rechecked   | `6a2eec126be1a674de47f382a8d948ff8cba9aee0e9196e4b5fb90b8a20e3562`                                                                                                                                                             |
| CurrentUser decryption                   | Succeeded under Acer SID `S-1-5-21-4050626127-617017809-3330928846-1001`; owner/SYSTEM-only protected folder ACL still matches                                                                                                 |
| Archive metadata, read locally again     | CUSTOM, format1.16-0,560TOC entries,38TABLE DATA entries; pg_restore18.4 exit0                                                                                                                                                 |
| SQL rendering, never executed            | Schema-only and data-only rendered in memory, exit0; SQL/records not printed or written to files;38COPY tables parsed for aggregate counts                                                                                     |
| Archived aggregate rows                  | auth.users0; storage.objects0; storage.buckets0; vault.secrets0; auth.schema_migrations82; realtime.schema_migrations91; storage.migrations74                                                                                  |
| Archive dependencies                     | Four extension entries: pg_stat_statements,pgcrypto,supabase_vault,uuid-ossp. Six managed event triggers, one publication, zero subscriptions/policies in rendered schema                                                      |
| Object owner names referenced            | pgbouncer,postgres,supabase_admin,supabase_auth_admin,supabase_realtime_admin,supabase_storage_admin. Grantees/role attributes/memberships require separate comparison; this owner list is not a complete role definition dump |
| Local server inventory                   | PG17 absent from standard install paths/installation registry; PG18.4 tools/server available; existing postgresql-x64-18 Windows service running, left untouched                                                               |
| Local TLS tool                           | Existing `C:\Program Files\Git\mingw64\bin\openssl.exe`, OpenSSL3.5.7. No certificate/key generated                                                                                                                            |
| Local port55417                          | No listener observed during inventory; not reserved; must recheck immediately before any approved start                                                                                                                        |
| Hosted evidence this review              | **No database connection or hosted query.** Earlier approved17.11/TLS/catalog evidence is historical, not refreshed here                                                                                                       |
| Execution                                | No cluster/database/role/extension/certificate creation; no restore, migration, ledger or hosted setting change;0/9migrations,0/210pgTAP                                                                                       |

Aggregate archive counts describe that backup snapshot, not current hosted contents or independently verified row completeness. The three internal migration tables are Supabase service history, not `supabase_migrations.schema_migrations`. Empty Auth/Storage/Vault business tables do not make the whole database empty or disposable.

## Compatibility and privacy requirements

Use the already validated pg_restore18.4 reader for this archive. PG17 source code also supports archive1.16; it would be incorrect to claim PG17 necessarily rejects this header. However, readable archive format does not guarantee generated PG18 SQL will execute on PG17.11. Keep that major-version compatibility gate open until an actual restore succeeds. [PG17 archive format definitions](https://raw.githubusercontent.com/postgres/postgres/REL_17_STABLE/src/bin/pg_dump/pg_backup_archiver.h), [dump compatibility](https://www.postgresql.org/docs/18/app-pgdump.html).

DPAPI uses **CurrentUser**, public entropy `ghumne-enyfguwoqhcprqeuhain-backup-v1`. This review successfully decrypted under the original Windows account without a password prompt, plaintext archive or credential change. A different account/SYSTEM/sandbox identity cannot be assumed to decrypt it. Preserve the Windows profile and its DPAPI master keys; retaining only the `.dpapi` file is not independent disaster recovery. No profile/key export or portable re-encryption is authorized. [Microsoft protection scope](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.dataprotectionscope).

The commands below stream binary archive bytes through native stdin, avoiding PowerShell's text pipeline and plaintext dump/SQL files. Decrypted data still exists in process memory and may reach paging/crash artifacts. Clearing byte arrays is best effort, not guaranteed elimination of every runtime copy. A restored PostgreSQL data directory/WAL contains database contents; DPAPI archive encryption does not encrypt the running database. Use a private ACL and a verified encrypted volume for sensitive contents. Volume encryption/profile recovery/off-device recovery have not been verified; do not change them automatically. Do not run a transcript/debug trace or print private native diagnostics/SQL/record values.

## What stock Windows PostgreSQL17 cannot reproduce automatically

- Supabase Vault0.3.1 is a C extension linked to libsodium. Its upstream build uses PGXS/Unix tooling; no compatible Windows17 binary has been verified. Do not replace it with dummy functions or silently omit its TOC entries and call recovery complete. The current archive's Vault table is empty, so it contains no Vault ciphertext requiring a source root key; future nonempty backups need a separate secret/key recovery plan. [Vault build source](https://github.com/supabase/vault/blob/main/Makefile), [Vault key portability](https://supabase.com/docs/guides/database/vault).
- Source installed extensions were pg_stat_statements1.11,pgcrypto1.3,plpgsql1.0,supabase_vault0.3.1,uuid-ossp1.1. Extension member definitions/binaries are not all embedded in pg_dump; installation scripts must exist on the destination. Functional pg_stat_statements also needs appropriate server preload configuration. btree_gist/pgTAP were not installed and are not needed for this pre-001 rehearsal.
- Database dumps do not recreate global roles, passwords, memberships, BYPASSRLS/SUPERUSER flags or cluster settings. Source owner/grantee identities and privileges must be mapped/reviewed. Creating NOLOGIN placeholders or using `--no-owner --no-acl` can support a limited content test, but cannot certify permission recovery. No local role bootstrap is approved/prepared for execution here.
- Six managed hooks are included: issue_graphql_placeholder/sql_drop; issue_pg_cron_access,issue_pg_graphql_access,issue_pg_net_access,pgrst_ddl_watch/ddl_command_end; pgrst_drop_watch/sql_drop. Restoring them is DDL with future effects, not inert metadata. Their functions/owners/extensions must be compatible. Do not disable source hooks or ignore hook errors.
- Auth/Storage/Realtime service executables, managed provisioning, GraphQL/PostgREST, API schema exposure/default grants, JWT/signing configuration, project API credentials, SMTP/OAuth/redirect settings, network restrictions, external Storage file bytes, Edge Functions and provider configuration are outside a single logical database archive. Global settings/publications/replication behavior also require comparison. Restored tables alone do not verify these services. [Supabase backup scope](https://supabase.com/docs/guides/platform/backups).
- Windows locale/collation/ICU can differ from the hosted Linux platform. A local C-locale cluster tests loading, not exact sorting/index or platform semantics. Restore matching database encoding/collation where available and document differences.

**Preferred local design, conditional:** a portable, verified PostgreSQL17 x64 distribution, its own data directory and local TLS certificate, loopback127.0.0.1:55417, no Windows service/PATH change, a new local-only SCRAM password and database `ghumne_recovery_pre001`. Leave the running PG18 service alone. PostgreSQL publishes an EDB Windows binaries ZIP option; no download/version/artifact hash has been selected or approved. [Official Windows distribution](https://www.postgresql.org/download/windows/).

**Practical decision:** local isolation is practical; a faithful full Supabase restore on stock Windows17 is currently blocked by the unverified Vault binary, role baseline and platform dependencies. Do not install17 merely to report a predictable failed full restore as validation. A local compatibility experiment is optional and would have narrower acceptance criteria. For platform recovery, prefer a separately approved disposable Supabase target if the local dependency gates cannot be met.

## Archived conditional local commands — NOT AUTHORIZED; impractical for full recovery

These are manual blocks for an ordinary interactive Acer PowerShell console. They are not a single unattended script. First approve the native binary artifact/path/hash and local-environment scope; then separately review extension/role compatibility before approving any restore. Binary acquisition/extraction, certificate generation, initdb, CREATE DATABASE, extension/role installation and restore all cause local changes and are **not authorized now**. No command below uses the hosted pooler or existing hosted password.

### 1. Common read-only guards and memory-only archive access

```powershell
$ErrorActionPreference = 'Stop'
$ghumnePg17 = 'C:\Users\Acer\Documents\Supabase\GhumnePG17Recovery\pgsql\bin'
$ghumnePg18 = 'C:\Program Files\PostgreSQL\18\bin'
$ghumneRoot = 'C:\Users\Acer\Documents\Supabase\GhumnePG17Recovery'
$ghumneData = Join-Path $ghumneRoot 'data'
$ghumneArchive = 'C:\Users\Acer\Documents\Supabase\GhumneBackup-20261021T142416Z\ghumne-pre001.dump.dpapi'
$ghumneSid = [Security.Principal.WindowsIdentity]::GetCurrent().User
if ($ghumneSid.Value -ne 'S-1-5-21-4050626127-617017809-3330928846-1001') { throw 'Use original Acer account.' }
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count) { throw 'Review PG overrides first.' }
if ((Get-FileHash -LiteralPath $ghumneArchive -Algorithm SHA256).Hash -ne '824639fee9e3031b5aa8dbc9216fbaa904f050895760ee7d790935194b026e4c') { throw 'Encrypted archive changed.' }
if ((Get-Item -LiteralPath $ghumneArchive).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected archive link.' }
$ghumneBackupAcl = Get-Acl -LiteralPath (Split-Path -Parent $ghumneArchive)
$ghumneBackupRules = @($ghumneBackupAcl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier]))
if (-not $ghumneBackupAcl.AreAccessRulesProtected -or $ghumneBackupRules.Count -ne 2 -or @($ghumneBackupRules | Where-Object { $_.IdentityReference.Value -notin @($ghumneSid.Value,'S-1-5-18') -or $_.AccessControlType -ne 'Allow' -or $_.FileSystemRights -ne 'FullControl' }).Count) { throw 'Backup ACL changed.' }
Add-Type -AssemblyName System.Security
function Get-GhumneArchiveBytes {
  $ghumneCipherBytes = [IO.File]::ReadAllBytes($ghumneArchive)
  $ghumneBytes = $null
  $ghumneKeep = $false
  try {
    $ghumneBytes = [Security.Cryptography.ProtectedData]::Unprotect($ghumneCipherBytes,[Text.Encoding]::UTF8.GetBytes('ghumne-enyfguwoqhcprqeuhain-backup-v1'),[Security.Cryptography.DataProtectionScope]::CurrentUser)
    $ghumneHasher = [Security.Cryptography.SHA256]::Create()
    try { $ghumneDigest = ([BitConverter]::ToString($ghumneHasher.ComputeHash($ghumneBytes))).Replace('-','').ToLowerInvariant() } finally { $ghumneHasher.Dispose() }
    if ($ghumneBytes.Length -ne 379581 -or $ghumneDigest -ne '6a2eec126be1a674de47f382a8d948ff8cba9aee0e9196e4b5fb90b8a20e3562') { throw 'Decrypted archive changed.' }
    $ghumneKeep = $true
    return ,$ghumneBytes
  } finally {
    [Array]::Clear($ghumneCipherBytes,0,$ghumneCipherBytes.Length)
    if (-not $ghumneKeep -and $null -ne $ghumneBytes) { [Array]::Clear($ghumneBytes,0,$ghumneBytes.Length) }
  }
}
function Invoke-GhumneArchiveTool([byte[]]$Bytes,[string]$Arguments) {
  # Arguments must be one of the exact reviewed strings below, never user SQL.
  $ghumneStart = New-Object Diagnostics.ProcessStartInfo
  $ghumneStart.FileName = Join-Path $ghumnePg18 'pg_restore.exe'
  $ghumneStart.Arguments = $Arguments
  $ghumneStart.UseShellExecute = $false
  # Native --password uses this trusted console; never redirect/capture CONIN$.
  $ghumneStart.CreateNoWindow = $false
  $ghumneStart.RedirectStandardInput = $true
  $ghumneStart.RedirectStandardOutput = $true
  $ghumneStart.RedirectStandardError = $true
  $ghumneNative = New-Object Diagnostics.Process
  $ghumneNative.StartInfo = $ghumneStart
  try {
    [void]$ghumneNative.Start()
    $ghumneOut = $ghumneNative.StandardOutput.ReadToEndAsync()
    $ghumneErr = $ghumneNative.StandardError.ReadToEndAsync()
    try { $ghumneNative.StandardInput.BaseStream.Write($Bytes,0,$Bytes.Length) } finally { $ghumneNative.StandardInput.Close() }
    $ghumneNative.WaitForExit()
    $ghumneOutput = $ghumneOut.GetAwaiter().GetResult()
    $ghumnePrivateError = $ghumneErr.GetAwaiter().GetResult()
    if ($ghumneNative.ExitCode -ne 0 -or $ghumnePrivateError.Length) { throw 'Archive operation failed/warned; stop. Diagnostics remain private in this console process; do not paste them unreviewed.' }
    return $ghumneOutput
  } finally { $ghumneNative.Dispose() }
}
# Optional repeat of the authorized archive-only inspection; NO -d/--dbname.
$ghumneMemory = Get-GhumneArchiveBytes
try { $ghumnePrivateToc = Invoke-GhumneArchiveTool $ghumneMemory '--list' } finally { [Array]::Clear($ghumneMemory,0,$ghumneMemory.Length) }
# Inspect metadata privately; do not print/render the archive or records.
```

Expected: matching hashes and local reader exit0. The helper's native password behavior uses Windows CONIN$/CONOUT$; run it from an actual interactive console for the future restore. This exact restore helper has been syntax-reviewed, not exercised against a database. [Native prompt source](https://github.com/postgres/postgres/blob/REL_18_STABLE/src/common/sprompt.c).

### 2. Approved acquisition, private directory, local TLS and cluster creation

**STOP before this block until environment creation is explicitly approved.** Obtain a PG17 x64 ZIP via the official Windows link; record the exact publisher URL, version, signature/hash and archive inspection before extraction. Reject unexpected paths/reparse points. Require postgres/initdb/pg_ctl17.x, preferably17.11 or a documented compatible later17 patch. The ZIP's exact download/hash is an unresolved input; no unverified download command is supplied. Extract only under the new root after its ACL is created, not over existing PostgreSQL installations.

```powershell
# HELD LOCAL WRITES: create a previously absent private root, then approved ZIP extraction.
if (Test-Path -LiteralPath $ghumneRoot) { throw 'Root exists; inspect rather than reuse/overwrite.' }
$ghumneParent = Split-Path -Parent $ghumneRoot
if ((Get-Item -LiteralPath $ghumneParent).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected parent link.' }
$ghumneSecurity = New-Object Security.AccessControl.DirectorySecurity
$ghumneSecurity.SetAccessRuleProtection($true,$false)
$ghumneSecurity.SetOwner($ghumneSid)
foreach ($ghumneAllowedSid in @($ghumneSid,(New-Object Security.Principal.SecurityIdentifier('S-1-5-18')))) {
  $ghumneSecurity.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($ghumneAllowedSid,[Security.AccessControl.FileSystemRights]::FullControl,[Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit',[Security.AccessControl.PropagationFlags]::None,[Security.AccessControl.AccessControlType]::Allow)))
}
(New-Object IO.DirectoryInfo($ghumneRoot)).Create($ghumneSecurity)
# Extract only the separately reviewed ZIP here; do not run an installer/service.
```

```powershell
# HELD LOCAL WRITES, after the exact native artifact has been verified/extracted.
foreach ($ghumneTool in @('postgres.exe','initdb.exe','pg_ctl.exe')) {
  $ghumneVersion = & (Join-Path $ghumnePg17 $ghumneTool) --version
  if ($LASTEXITCODE -ne 0 -or $ghumneVersion -notmatch '\(PostgreSQL\) 17\.\d+$') { throw 'Need approved PG17 binaries.' }
}
if (Test-Path -LiteralPath $ghumneData) { throw 'Never initialize/reuse an existing data directory.' }
if (@(Get-NetTCPConnection -State Listen -LocalPort 55417 -ErrorAction SilentlyContinue).Count) { throw 'Port55417 in use.' }
$ghumneTlsCert = Join-Path $ghumneRoot 'server.crt'
$ghumneTlsKey = Join-Path $ghumneRoot 'server.key'
if ((Test-Path -LiteralPath $ghumneTlsCert) -or (Test-Path -LiteralPath $ghumneTlsKey)) { throw 'Unexpected TLS files.' }
& 'C:\Program Files\Git\mingw64\bin\openssl.exe' req -x509 -newkey rsa:3072 -noenc -sha256 -days 7 -subj '/CN=Ghumne disposable local recovery' -addext 'subjectAltName=IP:127.0.0.1' -addext 'basicConstraints=critical,CA:TRUE' -addext 'keyUsage=critical,digitalSignature,keyEncipherment,keyCertSign' -addext 'extendedKeyUsage=serverAuth' -keyout $ghumneTlsKey -out $ghumneTlsCert
if ($LASTEXITCODE -ne 0) { throw 'Local test certificate generation failed.' }
# Unencrypted LOCAL server key stays within the private root; no Windows trust-store import.
& (Join-Path $ghumnePg17 'initdb.exe') -D $ghumneData --username=postgres --pwprompt --auth=scram-sha-256 --encoding=UTF8 --locale=C --data-checksums
if ($LASTEXITCODE -ne 0) { throw 'Local initdb failed; stop, do not rerun over partial files.' }
# Enter a NEW local-only password at initdb's private prompt, not the hosted password.
$ghumneLocalConfig = @"
listen_addresses = '127.0.0.1'
port = 55417
ssl = on
ssl_cert_file = '$($ghumneTlsCert.Replace('\','/'))'
ssl_key_file = '$($ghumneTlsKey.Replace('\','/'))'
cluster_name = 'ghumne_disposable_recovery_17'
wal_level = 'logical'
shared_preload_libraries = 'pg_stat_statements'
log_statement = 'none'
log_min_messages = 'panic'
log_min_error_statement = 'panic'
log_parameter_max_length_on_error = 0
"@
Add-Content -LiteralPath (Join-Path $ghumneData 'postgresql.conf') -Value $ghumneLocalConfig -Encoding ASCII
& (Join-Path $ghumnePg17 'pg_ctl.exe') -D $ghumneData -l (Join-Path $ghumneRoot 'postgres.log') -w start
if ($LASTEXITCODE -ne 0) { throw 'Local start failed; inspect privately.' }
$ghumneLocalAdmin = 'host=127.0.0.1 hostaddr=127.0.0.1 port=55417 dbname=postgres user=postgres sslmode=verify-full sslrootcert=' + $ghumneTlsCert.Replace('\','/') + ' connect_timeout=10 application_name=ghumne_local_recovery'
```

This local certificate is for the disposable listener only; the existing hosted CA/verify-full configuration is unchanged. No Windows service registration, existing service control, PATH/global PG* variable, trust-store import or network-listener expansion is needed. Certificate expiry requires a reviewed local renewal, never relaxed verification. [PG17 cluster initialization](https://www.postgresql.org/docs/17/app-initdb.html), [cluster control](https://www.postgresql.org/docs/17/app-pg-ctl.html).

### 3. Read-only local identity/compatibility gate, then empty test database

```powershell
$ghumneIdentitySql = @"
begin read only;
select jsonb_build_object('version',current_setting('server_version_num')::int,
 'database',current_database(),'user',current_user,
 'address',inet_server_addr()::text,'port',inet_server_port(),
 'directory',current_setting('data_directory'),'cluster',current_setting('cluster_name'),
 'tls',(select ssl from pg_catalog.pg_stat_ssl where pid=pg_backend_pid()),
 'available_extensions',(select jsonb_object_agg(name,default_version) from pg_catalog.pg_available_extensions
 where name in ('pg_stat_statements','pgcrypto','supabase_vault','uuid-ossp')));
commit;
"@
$ghumneIdentityRows = @(& (Join-Path $ghumnePg18 'psql.exe') -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneLocalAdmin --command $ghumneIdentitySql)
if ($LASTEXITCODE -ne 0 -or $ghumneIdentityRows.Count -ne 1) { throw 'Unknown local identity.' }
$ghumneIdentity = $ghumneIdentityRows[0] | ConvertFrom-Json
if ($ghumneIdentity.version -lt 170000 -or $ghumneIdentity.version -ge 180000 -or $ghumneIdentity.database -ne 'postgres' -or $ghumneIdentity.user -ne 'postgres' -or $ghumneIdentity.address -ne '127.0.0.1' -or $ghumneIdentity.port -ne 55417 -or [IO.Path]::GetFullPath($ghumneIdentity.directory) -ne $ghumneData -or $ghumneIdentity.cluster -ne 'ghumne_disposable_recovery_17' -or -not $ghumneIdentity.tls) { throw 'Wrong target: never proceed.' }
# Hard compatibility stop; availability is necessary, NOT installation/version/functionality proof.
foreach ($ghumneExtension in @('pg_stat_statements','pgcrypto','supabase_vault','uuid-ossp')) {
  if (-not $ghumneIdentity.available_extensions.PSObject.Properties[$ghumneExtension]) { throw ('Unavailable extension: '+$ghumneExtension+'. STOP; no restore or substitution.') }
}
# STOP again: source role attributes/grants and extension-version compatibility need review/approval.
```

With stock PG17, expect **supabase_vault unavailable**, hence stop before restoration. Do not convert this expected failure into a passing recovery result. No extension or role setup statement is authorized by the read-only gate. A future reviewed local-role script must cover all owner/grantee identities, memberships and necessary attributes; no global role passwords are in the archive. Do not run source roles/settings commands against hosted Ghumne.

Only after identity, extension and role gates are actually resolved and the database-creation scope approved:

```powershell
# HELD LOCAL WRITE. No --if-exists, reuse, DROP or --clean fallback.
& (Join-Path $ghumnePg18 'psql.exe') -X --password --set=ON_ERROR_STOP=1 --dbname $ghumneLocalAdmin --command 'CREATE DATABASE ghumne_recovery_pre001 TEMPLATE template0 ENCODING ''UTF8'';'
if ($LASTEXITCODE -ne 0) { throw 'Database creation failed; stop.' }
& (Join-Path $ghumnePg18 'psql.exe') -X --password --set=ON_ERROR_STOP=1 --dbname $ghumneLocalAdmin --command "COMMENT ON DATABASE ghumne_recovery_pre001 IS 'GHUMNE_LOCAL_RECOVERY_PRE001_ONLY_20261021';"
if ($LASTEXITCODE -ne 0) { throw 'Sentinel setup failed; stop.' }
$ghumneLocalTarget = $ghumneLocalAdmin.Replace('dbname=postgres ','dbname=ghumne_recovery_pre001 ')
```

### 4. Exact full-archive restore invocation — separately HELD

Use the exact local connection constructed above, never a hosted connection variable. Recheck identity/data directory/port/TLS/major immediately before restore, substituting expected database `ghumne_recovery_pre001` in the identity check, and require `shobj_description(oid,'pg_database')` sentinel plus no non-system relations/functions/event triggers. Stop on any nonempty test DB. Source owners/grantees and extension installation dependencies must already be independently reviewed. Those gates remain unresolved; **this invocation is prepared, not a runnable full-recovery approval packet yet**.

```powershell
# HELD RESTORE WRITE: only after approved local target, complete role/extension gates and fresh empty-target check.
if ($ghumneLocalTarget -ne ('host=127.0.0.1 hostaddr=127.0.0.1 port=55417 dbname=ghumne_recovery_pre001 user=postgres sslmode=verify-full sslrootcert=' + $ghumneTlsCert.Replace('\','/') + ' connect_timeout=10 application_name=ghumne_local_recovery')) { throw 'Local connection changed.' }
$ghumneEmptyTargetSql = @"
begin read only;
select jsonb_build_object('version',current_setting('server_version_num')::int,
 'database',current_database(),'user',current_user,'address',inet_server_addr()::text,
 'port',inet_server_port(),'directory',current_setting('data_directory'),
 'cluster',current_setting('cluster_name'),
 'tls',(select ssl from pg_catalog.pg_stat_ssl where pid=pg_backend_pid()),
 'sentinel',(select shobj_description(oid,'pg_database') from pg_catalog.pg_database where datname=current_database()),
 'relations',(select count(*) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname not in ('pg_catalog','information_schema') and n.nspname !~ '^pg_toast'),
 'functions',(select count(*) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname not in ('pg_catalog','information_schema')),
 'events',(select count(*) from pg_catalog.pg_event_trigger));
commit;
"@
$ghumneEmptyRows = @(& (Join-Path $ghumnePg18 'psql.exe') -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneLocalTarget --command $ghumneEmptyTargetSql)
if ($LASTEXITCODE -ne 0 -or $ghumneEmptyRows.Count -ne 1) { throw 'Empty-target check failed.' }
$ghumneEmpty = $ghumneEmptyRows[0] | ConvertFrom-Json
if ($ghumneEmpty.version -lt 170000 -or $ghumneEmpty.version -ge 180000 -or $ghumneEmpty.database -ne 'ghumne_recovery_pre001' -or $ghumneEmpty.user -ne 'postgres' -or $ghumneEmpty.address -ne '127.0.0.1' -or $ghumneEmpty.port -ne 55417 -or [IO.Path]::GetFullPath($ghumneEmpty.directory) -ne $ghumneData -or $ghumneEmpty.cluster -ne 'ghumne_disposable_recovery_17' -or -not $ghumneEmpty.tls -or $ghumneEmpty.sentinel -ne 'GHUMNE_LOCAL_RECOVERY_PRE001_ONLY_20261021' -or $ghumneEmpty.relations -ne 0 -or $ghumneEmpty.functions -ne 0 -or $ghumneEmpty.events -ne 0) { throw 'Wrong/nonempty local target; stop.' }
$ghumneMemory = Get-GhumneArchiveBytes
try {
  $ghumneRestoreArguments = '--password --exit-on-error --single-transaction --dbname "' + $ghumneLocalTarget + '"'
  $ghumnePrivateRestoreOutput = Invoke-GhumneArchiveTool $ghumneMemory $ghumneRestoreArguments
} finally { [Array]::Clear($ghumneMemory,0,$ghumneMemory.Length) }
```

No `--clean`, `--create`, `--disable-triggers`, `--role`, role minting, jobs or filtering; source ownership/ACLs are retained, so missing roles/privileges are failures. Native prompt asks only for the new local password. `--single-transaction --exit-on-error` is an atomic restore attempt for SQL errors; a warning with exit0 can still mean the transaction committed. The helper conservatively stops on any diagnostic; inspect local state read-only before deciding next steps, never assume a warning rolled back. Do not suppress errors or repeatedly replay into a changed DB. Arbitrary functions/external effects cannot be made safe solely by a transaction. Inspect source DDL privately before execution. A failed attempt is not validation. [Restore behavior](https://www.postgresql.org/docs/18/app-pgrestore.html).

### 5. Exact validation commands after an approved successful restore

First derive **expected counts for all38COPY tables from the same decrypted archive**, never from estimates. This block is archive-only until its explicit local psql SELECT. Do not display the rendered SQL/data or diagnostics. Count parsing rejects unrecognized coverage; a future archive with different COPY formatting requires review rather than bypass.

```powershell
$ghumneMemory = Get-GhumneArchiveBytes
try { $ghumnePrivateDataSql = Invoke-GhumneArchiveTool $ghumneMemory '--data-only --file=-' } finally { [Array]::Clear($ghumneMemory,0,$ghumneMemory.Length) }
$ghumneCopies = [regex]::Matches($ghumnePrivateDataSql,'(?ms)^COPY (?<schema>"[^"]+"|[a-z_][a-z0-9_]*)\.(?<table>"[^"]+"|[a-z_][a-z0-9_]*)[^\r\n]* FROM stdin;\r?\n(?<data>.*?)^\\\.\r?$')
if ($ghumneCopies.Count -ne 38) { throw 'Unknown archive COPY coverage.' }
$ghumneExpected = @{}
$ghumneCountSelects = @()
foreach ($ghumneCopy in $ghumneCopies) {
  $ghumneSchemaName = $ghumneCopy.Groups['schema'].Value.Trim('"')
  $ghumneTableName = $ghumneCopy.Groups['table'].Value.Trim('"')
  if ($ghumneSchemaName -notmatch '^[a-z_][a-z0-9_]*$' -or $ghumneTableName -notmatch '^[a-z_][a-z0-9_]*$') { throw 'Unexpected identifier.' }
  $ghumneQualified = $ghumneSchemaName+'.'+$ghumneTableName
  if ($ghumneExpected.ContainsKey($ghumneQualified)) { throw 'Duplicate COPY table.' }
  $ghumnePayload = $ghumneCopy.Groups['data'].Value
  if ($ghumnePayload.Length -and -not $ghumnePayload.EndsWith("`n")) { throw 'Unknown COPY boundary.' }
  $ghumneExpected[$ghumneQualified] = [regex]::Matches($ghumnePayload,"`n").Count
  $ghumneCountSelects += "select '$ghumneQualified' as table_name, count(*)::bigint as rows from " + '"'+$ghumneSchemaName+'"."'+$ghumneTableName+'"'
}
$ghumnePrivateDataSql = $null
$ghumneCopies = $null
$ghumneCopy = $null
$ghumnePayload = $null
$ghumneCountsSql = 'begin read only; select jsonb_object_agg(table_name,rows) from (' + ($ghumneCountSelects -join ' union all ') + ') q; commit;'
$ghumneActualRows = @(& (Join-Path $ghumnePg18 'psql.exe') -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneLocalTarget --command $ghumneCountsSql)
if ($LASTEXITCODE -ne 0 -or $ghumneActualRows.Count -ne 1) { throw 'Count query failed.' }
$ghumneActual = $ghumneActualRows[0] | ConvertFrom-Json
if (@($ghumneActual.PSObject.Properties).Count -ne 38) { throw 'Incomplete result.' }
foreach ($ghumneTable in $ghumneExpected.Keys) {
  if ($null -eq $ghumneActual.PSObject.Properties[$ghumneTable] -or [long]$ghumneActual.$ghumneTable -ne $ghumneExpected[$ghumneTable]) { throw ('Row-count mismatch: '+$ghumneTable) }
}
'Archive/restore row-count comparison: 38/38 (counts only; further checks required).'
```

Run this **read-only SQL only on the pinned disposable local target**, not against a hosted project:

```sql
begin read only;
select current_database(), current_user, current_setting('server_version'),
       inet_server_addr(), inet_server_port(), current_setting('data_directory');
select e.extname, e.extversion, n.nspname
from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace
order by e.extname;
select n.nspname, c.relkind, count(*)
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname not in ('pg_catalog','information_schema') and n.nspname !~ '^pg_toast'
group by n.nspname,c.relkind order by n.nspname,c.relkind;
select n.nspname, c.relname, pg_catalog.pg_get_userbyid(c.relowner) as owner,
       c.relrowsecurity, c.relforcerowsecurity
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname in ('auth','storage','realtime','extensions','vault','public','private')
order by n.nspname,c.relname;
select evtname, evtevent, evtenabled, pg_catalog.pg_get_userbyid(evtowner) as owner
from pg_catalog.pg_event_trigger order by evtname;
select count(*) as invalid_indexes from pg_catalog.pg_index
where not indisvalid or not indisready;
select schemaname, tablename, policyname, roles, cmd
from pg_catalog.pg_policies order by schemaname,tablename,policyname;
select exists(select 1 from pg_catalog.pg_namespace where nspname='private') as private_exists,
       exists(select 1 from pg_catalog.pg_namespace where nspname='supabase_migrations') as application_history_exists;
commit;
```

Expected pre-001: matching source extension versions/schemas and ordinary/partition/sequence inventory; all38counts match (including0/0/0/0 and82/91/74above); six enabled managed events/expectedowners; zero invalid indexes; zero source policies; private/historyfalse. Compare function signatures/definitions via private hashes, constraints/validated state, sequence states, owners/ACLs/default ACLs, roles/memberships, trigger definitions/enabled state, publication membership and extension-config coverage against the source snapshot. Count equality alone cannot prove identical values; exact content/sequence/definition comparisons and a reviewed reference manifest remain necessary for a full recovery pass. Do not print records, Vault decrypted views, role passwords, function bodies containing private material or arbitrary settings.

**No RLS or Auth signup pass can result from this pre-001 snapshot.** It has no Ghumne tables/policies/trigger. Signup and real API-role/RLS checks belong after separately approved001/testing in a disposable platform-compatible environment, not this recovery rehearsal or hosted development without approval. Do not install pgTAP or execute the210assertions here.

On failure, preserve the encrypted source backup; keep diagnostics private/in memory or separately approved encrypted evidence. Report exit/error class and the failed gate, not record values. Do not apply001, repair history, grant hosted permissions or retry with relaxed TLS/ignored errors. Stop only this approved local cluster with its exact data path; do not delete or stop any existing service:

```powershell
# HELD until this exact local cluster exists and its identity is confirmed.
if ([IO.Path]::GetFullPath($ghumneData) -ne 'C:\Users\Acer\Documents\Supabase\GhumnePG17Recovery\data') { throw 'Unexpected stop target.' }
if ((Get-Content -LiteralPath (Join-Path $ghumneData 'PG_VERSION') -Raw).Trim() -ne '17') { throw 'Wrong cluster.' }
& (Join-Path $ghumnePg17 'pg_ctl.exe') -D $ghumneData -m fast -w stop
if ($LASTEXITCODE -ne 0) { throw 'Local stop failed; inspect, do not control other services.' }
```

No recursive cleanup/destruction command is provided. Stopping does not erase local data/key/logs. Their eventual deletion/retention needs a separately reviewed exact-path decision.

## Alternative: a new disposable Supabase project

This is the more faithful platform option if Windows Vault/native roles cannot be reproduced. **No other project has been accessed, selected or created.** Approval must name a NEW disposable project and authorize its creation under available Free capacity; if creation requires a paid plan/billing or the requested major cannot be selected, stop. Do not pause/delete another project to free quota. Do not use Mount Kailash or existing Ghumne as a substitute.

After creation approval, obtain only its nonsecret project ref/Session pooler parameters and public CA; use private native password prompts and verify-full, never CLI token role minting. Before any restore approval, confirm server17/platform build, managed schemas/roles/extensions/versions, event triggers, service-history versions, empty business tables, schema exposure and default privileges with read-only inspection. Require an explicit disposable label, fresh backup baseline and source-ref rejection guard. No app env/linked target should change.

**Do not send this raw full archive to a fresh Supabase project.** Supabase already provisions Auth/Storage/Realtime/Vault schemas and managed owners, so a full replay can collide or require unavailable privileges. A native, explicitly reviewed TOC/SQL adaptation must preserve the archive, enumerate every skipped/replaced managed entry and every selected data item, handle existing service-history rows and preserve platform grants/hooks. Do not use blanket `--clean`, reset, history truncation, superuser/role grants or “ignore errors.” Its exact executable command/file/hash cannot safely be finalized before that target's catalog is known. The official CLI guide illustrates platform-specific adaptation; its Docker/password-in-URL steps are not adopted here. [Supabase manual migration requirements](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).

The current Vault rows are0, so do not retrieve or copy a root encryption key for this test. A later nonempty Vault/column-encryption backup would need separately approved private key handling, not a key in chat/logs. API/Auth/Storage configuration still needs independent recovery evidence, even after a database-only test passes. This alternative is a **requirements plan**, not an approved or already executable cloud restore.

## Separate migration-history bookkeeping: reviewed, still held

File: [plans/001-native-ledger-after-apply.sql](plans/001-native-ledger-after-apply.sql), unchanged SHA-256 **ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f**. It is outside migration discovery and is not a tenth business migration. Migration001 remains SHA-256 **d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1**.

Native `psql --file 001` applies SQL without recording CLI history. A later CLI push could then try to replay001. Standard bookkeeping is needed before resuming CLI-managed migrations; it is not a prerequisite for001's database behavior. Do not replace existing business schema or mark unknown SQL as applied. [Pinned CLI2.121.0 history implementation](https://github.com/supabase/cli/blob/v2.121.0/apps/cli/src/command-internal/migration-history.ts).

Exact effects,11outerstatements:

1. BEGIN; transaction-local search_path=pg_catalog,lock_timeout5s,statement_timeout30s.
2. Read-only division guard: database/userpostgres,major17,historyschemaabsent, five named ordinary RLS tables, five named private helpers and enabled Authsignuphook. This is a structural check, **not proof of correct001 execution, target project identity or source equality**; pinned outer connection/file hashes and successful postchecks remain required.
3. CREATE SCHEMA supabase_migrations; revoke ALL on it from PUBLIC,anon,authenticated,service_role.
4. CREATE TABLE supabase_migrations.schema_migrations(version text NOT NULL PRIMARY KEY,statements text[],name text), with its implicit primary-key index; revoke ALL on that table from the same API/PUBLIC grantees. Managed DDL hooks may also run; verify final ACLs.
5. INSERT exactly one row: version202610200001,nameidentity,statements array holding the entire approved001source as **one inert text value**. No stored-source replay, upsert, role, extension, seed-history, UPDATE/DELETE or other migration.
6. COMMIT. Schema/table are owned by the executing trusted owner; no role attributes change.

This file must **not** run during restoration of the pre-001 backup: history should remain absent. After future approved001, pause for read-only verification, then obtain separate explicit approval of this bookkeeping file/hash/effects.001 and bookkeeping commit separately. If001commits but history fails, freeze later migrations/CLIpush; inspect read-only and prepare a new reviewed repair, never replay001 or blindly mark it applied. Canonical types/source match statically; actual CLI history reconciliation remains untested.

## Final gates and requested approval scope

**GO:** completed local archive integrity, CurrentUser decryption and dependency/aggregate inspection. **NO-GO:** claiming recovery verified, creating a disposable environment now, any restore, migration001, history bookkeeping or hosted write.

Open gates: select/verify native17artifact; native Vault/platform feasibility; complete source role/settings/definition reference manifest; compatible disposable target with explicit approval; private destination storage/profile recovery plan; actual zero-error restore and schema/data/permissions checks; separate platform/Auth/service checks. A readable encrypted archive is useful protection but is not verified rollback. Free has no managed scheduled backup; changes/new users after the snapshot are outside it. No recovery-time guarantee or acceptance of data loss is inferred.

The previous local feasibility task is complete; native installation/restore is not authorized. The proposed new cloud target is now blocked by confirmed zero Free capacity and the owner's prohibition. **Do not request or imply project-creation permission as the next step.** The next possible hosted write is only the separately reviewed001approval in the consolidated packet, with recovery still explicitly unverified; bookkeeping and runtime tests remain separate later decisions. Waiting is the safest choice if the owner requires a tested restore.

Local documentation validation: six changed Markdown files pass formatting;29PowerShell blocks across the review packet parse without executing them; three recovery SELECT/READ ONLY SQL blocks (16statements) parse offline. Existing native-plan/preflight/preparation tests pass41/41; exact001/source/stage/all-nine/config/target and ledger hash guards pass with no connection. Prior full application check/build/browser totals are historical, not rerun for this documentation-only review. None of these checks is a restore or security pass.
