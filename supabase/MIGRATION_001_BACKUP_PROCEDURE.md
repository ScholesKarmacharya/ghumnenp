# Native Windows private pre-001 backup

**Status update — 2026-10-21:** source/backup/manifest/ACL/DPAPI guards passed again before the separately owner-approved migration 001, which committed at **16:58:58Z / 22:43:58 Asia/Katmandu**. Read-only postchecks passed. The backup and manifest were not changed or replaced: they remain a **pre-001** snapshot, locally validated and **never restore-tested**. No new export, restore or other backup operation ran. Statements below that no hosted schema changed describe the original backup operation, not the subsequent approved migration. [Execution receipt and remaining limits](MIGRATION_001_EXECUTION_PLAN.md#migration-001-completed--2026-10-21).

Current consolidated review (2026-10-21): the owner confirms ScholesKarmacharya's Org is FREE with **zero available Free project slots**. No new recovery project, pause/deletion, billing change, local installation or restore is authorized. Completed backup/integrity/decryption evidence below is reused, not repeated. **RecoveryVerified=false.** Preserve the immutable encrypted archive, manifest/public entropy/hash and protected ACL, and retain the owning Windows profile/DPAPI master keys. A ciphertext copy can reduce disk-loss risk but does not independently solve profile/key loss; no copy/export/re-encryption is performed without a reviewed destination/scope. [Current decision, risks and separate001approval](MIGRATION_001_EXECUTION_PLAN.md#current-consolidated-decision--2026-10-21).

Reviewed/performed 2026-10-21, Asia/Katmandu. Target **enyfguwoqhcprqeuhain** only. The owner authorized a private export after confirming source read-only behavior. **Backup/export is not migration/restore authorization.** No hosted data, schema, role, extension, ledger or persistent setting was changed.

## Actual result

- Private directory: **C:\Users\Acer\Documents\Supabase\GhumneBackup-20261021T142416Z**.
- Archive: **ghumne-pre001.dump.dpapi**; raw archive size379,581 bytes. Completed **2026-10-21 20:10:14 Asia/Katmandu** (14:25:14Z).
- Directory inheritance disabled; exactly the owning Acer account and SYSTEM have explicit access. Raw dump/TOC/diagnostic temporary files were removed only after encrypted copies decrypted byte-identically. This is not a secure-erasure claim.
- Dump/list/full local read all exit0; no diagnostics. All 38 expected ordinary-table TABLE DATA entries present, including extension-config data for vault.secrets. This proves structural entries, not every row/filter/managed ownership dependency.
- Raw archive SHA-256 **6a2eec126be1a674de47f382a8d948ff8cba9aee0e9196e4b5fb90b8a20e3562**; encrypted SHA-256 **824639fee9e3031b5aa8dbc9216fbaa904f050895760ee7d790935194b026e4c**.
- Metadata-only manifest.json in the private directory; sanitized receipt in ignored test-results/ghumne-read-only/private-backup-receipt.json. No archive/record contents/passwords are in Git/chat/log output.
- Encryption: Windows DPAPI **CurrentUser**, public entropy **ghumne-enyfguwoqhcprqeuhain-backup-v1**. The owning Windows account/profile must remain recoverable. This is **not an independently portable/off-site recovery solution**. No password/key/trust/credential setting was changed to encrypt it.
- **RestoreExecuted=false; RecoveryVerified=false; migrations0; pgTAP0.** No hosted restore or other-project access occurred.

An initial coverage-check login returned native exit2/no rows; no emptiness conclusion or dump followed that failure. A persistent native terminal retry succeeded, then the separately prompted dump succeeded. Only nonsecret connection diagnostics were captured for that retry; dump diagnostics stayed private. Empty local output is never a successful database result.

## Why the export is read-only on the source

Native tools **C:\Program Files\PostgreSQL\18\bin\pg_dump.exe** and **pg_restore.exe** both report 18.4. PostgreSQL18 dump supports reading server 17.11; output restored into an older major is **not guaranteed**, even when the source was that major. Keep exact-PG17 restore compatibility unverified until tested. [Native dump documentation](https://www.postgresql.org/docs/18/app-pgdump.html).

Reviewed [PG18 dump source](https://raw.githubusercontent.com/postgres/postgres/REL_18_STABLE/src/bin/pg_dump/pg_dump.c): it uses an explicit REPEATABLE READ, READ ONLY transaction, metadata reads, COPY TO and shared locks. The selected command contains no role switch, migration, extension, INSERT/UPDATE/DELETE or restore. It sets connection/session parameters, not persistent hosted settings. Existing operator privileges are unchanged. **--enable-row-security** keeps row_security on; permission failures/filtering stop coverage review rather than being worked around. Startup default_transaction_read_only was previously observed off and is not relied on.

The source can still log connections, update statistics and experience read/lock load. No promise of zero platform I/O is made. No foreign-data scan/parallel workers/custom options were selected. A fresh catalog-only check confirmed trusted 17.11/postgres/read-only context, all relevant local tables readable with RLS not active for this existing operator, zero foreign tables/subscriptions/large objects and no application/private/history objects. Database size 10,794,675 bytes is metadata, not a record count. [Reviewed backup preflight](preflight/hosted-backup-read-only.sql), SHA-256 **33dbf3952d705fbdbd2e3c661826e084a755e934689bad8ad1c7414afcbef7c7**.

## PowerShell procedure for an approved future refresh

Use ordinary inline commands in a trusted Acer PowerShell console, not an execution-policy bypass/script-file workaround. Each native --password prompt is private; never enter the password in chat, arguments, env variables, files, transcripts or debug tracing. No new dependency, Docker/WSL, CLI token/login/link, global-role dump or paid feature is involved. Run blocks sequentially and inspect each result. Do not overwrite/reuse the completed backup directory.

Connection and read-only precheck:

```powershell
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$ErrorActionPreference = 'Stop'
$ghumneBin = 'C:\Program Files\PostgreSQL\18\bin'
$ghumneBase = 'C:\Users\Acer\Documents\Supabase'
$ghumneCa = Join-Path $ghumneBase 'prod-ca-2021.crt'
$ghumneQuery = Join-Path (Get-Location) 'supabase/preflight/hosted-backup-read-only.sql'
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count -gt 0) { throw 'PG overrides require review.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneCa).Hash -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'CA changed.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneQuery).Hash -ne '33dbf3952d705fbdbd2e3c661826e084a755e934689bad8ad1c7414afcbef7c7') { throw 'Precheck changed.' }
foreach ($ghumneTool in @('pg_dump.exe','pg_restore.exe')) {
  $ghumneVersion = & (Join-Path $ghumneBin $ghumneTool) --version
  if ($LASTEXITCODE -ne 0 -or $ghumneVersion -notmatch '\(PostgreSQL\) 18\.4$') { throw 'Client version changed.' }
}
$ghumneConn = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_readonly_backup'
$ghumneRows = @(& (Join-Path $ghumneBin 'psql.exe') -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneConn --file $ghumneQuery)
if ($LASTEXITCODE -ne 0 -or $ghumneRows.Count -ne 1) { throw 'Unknown/failed backup precheck.' }
$ghumneMeta = $ghumneRows[0] | ConvertFrom-Json
if ($ghumneMeta.context.database -ne 'postgres' -or $ghumneMeta.context.session_user -ne 'postgres' -or $ghumneMeta.context.current_user -ne 'postgres' -or $ghumneMeta.context.server_version -ne '17.11' -or $ghumneMeta.context.transaction_read_only -ne 'on' -or -not $ghumneMeta.all_local_tables_readable_without_policy_filter -or $ghumneMeta.foreign_table_count -ne 0 -or $ghumneMeta.subscription_count -ne 0 -or $ghumneMeta.large_object_count -ne 0 -or $ghumneMeta.database_size_bytes -gt 536870912 -or $ghumneMeta.private_schema_exists -or $ghumneMeta.migration_history_exists -or $ghumneMeta.application_relation_count -ne 0) { throw 'Scope changed; review before export.' }
```

Inspect the complete metadata/owners before export. Those guards reflect the reviewed pre-001 state, not a universal future-backup restriction. New data/schemas/large objects/subscriptions need a revised coverage plan, not automatic exclusions. Separate read/dump snapshots require a quiet schema window.

Create a new private directory with its restrictive ACL at creation; change no existing parent ACL:

```powershell
$ghumneIdentity = [Security.Principal.WindowsIdentity]::GetCurrent()
if ($ghumneIdentity.User.Value -ne (Get-Acl -LiteralPath $ghumneBase).GetOwner([Security.Principal.SecurityIdentifier]).Value) { throw 'Use the owning Acer account.' }
foreach ($ghumneParent in @('C:\Users\Acer\Documents',$ghumneBase)) {
  if ((Get-Item -LiteralPath $ghumneParent).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected redirected parent.' }
}
$ghumneDir = Join-Path $ghumneBase ('GhumneBackup-' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ'))
if (Test-Path -LiteralPath $ghumneDir) { throw 'Backup directory exists.' }
$ghumneSecurity = New-Object Security.AccessControl.DirectorySecurity
$ghumneSecurity.SetAccessRuleProtection($true,$false)
$ghumneSecurity.SetOwner($ghumneIdentity.User)
foreach ($ghumneSid in @($ghumneIdentity.User,(New-Object Security.Principal.SecurityIdentifier('S-1-5-18')))) {
  $ghumneRule = New-Object Security.AccessControl.FileSystemAccessRule($ghumneSid,[Security.AccessControl.FileSystemRights]::FullControl,[Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit',[Security.AccessControl.PropagationFlags]::None,[Security.AccessControl.AccessControlType]::Allow)
  $ghumneSecurity.AddAccessRule($ghumneRule)
}
(New-Object IO.DirectoryInfo($ghumneDir)).Create($ghumneSecurity)
$ghumneAcl = Get-Acl -LiteralPath $ghumneDir
$ghumneRules = @($ghumneAcl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier]))
if (-not $ghumneAcl.AreAccessRulesProtected -or $ghumneRules.Count -ne 2 -or @($ghumneRules | Where-Object { $_.IdentityReference.Value -notin @($ghumneIdentity.User.Value,'S-1-5-18') }).Count -gt 0) { throw 'Private ACL check failed.' }
```

Export in the same trusted interactive console. Windows native prompts use CONIN$/CONOUT$; redirection below is only private diagnostics, not password capture. [Native prompt implementation](https://raw.githubusercontent.com/postgres/postgres/REL_18_STABLE/src/common/sprompt.c). Preserve files privately on any failure; do not retry with relaxed TLS/grants/RLS or omit an inaccessible table.

```powershell
$ghumneDump = Join-Path $ghumneDir 'ghumne-pre001.dump'
$ghumneDumpError = Join-Path $ghumneDir 'dump-error.txt'
$ErrorActionPreference = 'Continue'
& (Join-Path $ghumneBin 'pg_dump.exe') --password --format=custom --quote-all-identifiers --enable-row-security --lock-wait-timeout=5000 --dbname $ghumneConn --file $ghumneDump 2> $ghumneDumpError
$ghumneDumpExit = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
if ($ghumneDumpExit -ne 0 -or (Get-Item -LiteralPath $ghumneDumpError).Length -ne 0) { throw 'Dump failed/warned; inspect diagnostics privately.' }
```

## Local integrity/coverage checks — no database connection

No --dbname/-d/host/user is supplied to pg_restore. Reject inherited PG* overrides before running. --list only reads the archive; --file=NUL reads/decompresses all entries and renders SQL to the Windows null device. **Generated SQL is never executed.** [pg_restore modes](https://www.postgresql.org/docs/18/app-pgrestore.html).

```powershell
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count -gt 0) { throw 'Unexpected PG overrides.' }
$ghumneToc = Join-Path $ghumneDir 'archive-toc.txt'
$ghumneListError = Join-Path $ghumneDir 'list-error.txt'
$ghumneReadError = Join-Path $ghumneDir 'read-all-error.txt'
$ghumneReadOut = Join-Path $ghumneDir 'read-all-output.txt'
$ghumneList = Start-Process -FilePath (Join-Path $ghumneBin 'pg_restore.exe') -ArgumentList @('--list',('"'+$ghumneDump+'"')) -RedirectStandardOutput $ghumneToc -RedirectStandardError $ghumneListError -WindowStyle Hidden -Wait -PassThru
if ($ghumneList.ExitCode -ne 0 -or (Get-Item -LiteralPath $ghumneListError).Length -ne 0) { throw 'TOC check failed/warned.' }
$ghumneRead = Start-Process -FilePath (Join-Path $ghumneBin 'pg_restore.exe') -ArgumentList @('--exit-on-error','--file=NUL',('"'+$ghumneDump+'"')) -RedirectStandardOutput $ghumneReadOut -RedirectStandardError $ghumneReadError -WindowStyle Hidden -Wait -PassThru
if ($ghumneRead.ExitCode -ne 0 -or (Get-Item -LiteralPath $ghumneReadError).Length -ne 0 -or (Get-Item -LiteralPath $ghumneReadOut).Length -ne 0) { throw 'Full-read check failed/warned.' }
$ghumneExpected = @($ghumneMeta.relations | Where-Object { $_.kind -eq 'r' } | ForEach-Object { $_.schema_name+'.'+$_.relation_name })
$ghumneTables = @(Get-Content -LiteralPath $ghumneToc | ForEach-Object { if ($_ -match '^\d+;\s+\d+\s+\d+\s+TABLE DATA\s+(\S+)\s+(\S+)\s+') { $Matches[1]+'.'+$Matches[2] } })
if (@($ghumneExpected | Where-Object { $_ -notin $ghumneTables }).Count -gt 0) { throw 'Missing table data entry; coverage not accepted.' }
$ghumneHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneDump).Hash.ToLowerInvariant()
```

The TOC comparison is suitable for the reviewed ordinary managed names. Unusual quoted/whitespace names or materialized/foreign/partition data require revised comparison, not an assumed match. Table entry presence does not prove every source row, extension filter or restore dependency.

Protect the archive and all private temporary output with built-in account-bound encryption. The synthetic DPAPI capability test and actual archive round trip passed. The memory-bound procedure stops above 128 MiB; larger backups need reviewed streaming encryption. Delete only checked temporary files after every encrypted file round-trips; no recursive deletion. Preserve raw archive hash, encrypted hash, UTC time, versions, target, coverage and recovery=false in a metadata-only manifest.

```powershell
Add-Type -AssemblyName System.Security
$ghumneEntropy = [Text.Encoding]::UTF8.GetBytes('ghumne-enyfguwoqhcprqeuhain-backup-v1')
$ghumneEncrypted = New-Object System.Collections.Generic.List[string]
foreach ($ghumnePlainPath in @($ghumneDump,$ghumneToc,$ghumneDumpError,$ghumneListError,$ghumneReadError,$ghumneReadOut)) {
  if (-not [IO.Path]::GetFullPath($ghumnePlainPath).StartsWith($ghumneDir+'\',[StringComparison]::OrdinalIgnoreCase) -or ((Get-Item -LiteralPath $ghumnePlainPath).Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Unexpected private-file target.' }
  $ghumnePlain = [IO.File]::ReadAllBytes($ghumnePlainPath)
  $ghumneRoundTrip = $null
  try {
    if ($ghumnePlain.Length -gt 134217728) { throw 'Encryption size limit.' }
    if ($ghumnePlainPath -eq $ghumneDump -and [Text.Encoding]::ASCII.GetString($ghumnePlain,0,5) -ne 'PGDMP') { throw 'Bad archive header.' }
    $ghumneCipherPath = $ghumnePlainPath+'.dpapi'
    $ghumneCipher = [Security.Cryptography.ProtectedData]::Protect($ghumnePlain,$ghumneEntropy,[Security.Cryptography.DataProtectionScope]::CurrentUser)
    $ghumneStream = [IO.File]::Open($ghumneCipherPath,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
    try { $ghumneStream.Write($ghumneCipher,0,$ghumneCipher.Length); $ghumneStream.Flush($true) } finally { $ghumneStream.Dispose() }
    $ghumneRoundTrip = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($ghumneCipherPath),$ghumneEntropy,[Security.Cryptography.DataProtectionScope]::CurrentUser)
    $ghumneSha = [Security.Cryptography.SHA256]::Create()
    try { $ghumneSame = [Convert]::ToBase64String($ghumneSha.ComputeHash($ghumnePlain)) -eq [Convert]::ToBase64String($ghumneSha.ComputeHash($ghumneRoundTrip)) } finally { $ghumneSha.Dispose() }
    if (-not $ghumneSame) { throw 'Round-trip mismatch; keep private plaintext.' }
    $ghumneEncrypted.Add($ghumnePlainPath)
  } finally {
    if ($ghumnePlain) { [Array]::Clear($ghumnePlain,0,$ghumnePlain.Length) }
    if ($ghumneRoundTrip) { [Array]::Clear($ghumneRoundTrip,0,$ghumneRoundTrip.Length) }
  }
}
foreach ($ghumnePlainPath in $ghumneEncrypted) {
  if (-not [IO.Path]::GetFullPath($ghumnePlainPath).StartsWith($ghumneDir+'\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Cleanup outside private directory.' }
  Remove-Item -LiteralPath $ghumnePlainPath
}
[ordered]@{ProjectRef='enyfguwoqhcprqeuhain';CreatedUtc=[DateTime]::UtcNow.ToString('o');Server='17.11';Client='18.4';Archive=(Join-Path $ghumneDir 'ghumne-pre001.dump.dpapi');PlaintextSha256=$ghumneHash;EncryptedSha256=(Get-FileHash -Algorithm SHA256 -LiteralPath ($ghumneDump+'.dpapi')).Hash;ExpectedOrdinaryTables=$ghumneExpected.Count;TableDataEntries=$ghumneTables.Count;DumpExit=0;LocalFullReadExit=0;EncryptionRoundTrip=$true;Protection='DPAPI CurrentUser; preserve owning Windows profile';Entropy='ghumne-enyfguwoqhcprqeuhain-backup-v1';RestoreExecuted=$false;RecoveryVerified=$false} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $ghumneDir 'manifest.json') -Encoding UTF8
```

[Microsoft DPAPI scope](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.dataprotectionscope). No decryption-to-screen, plaintext SQL export or local/hosted SQL execution is part of validation.

## What a real restore test still needs

The detailed [recovery validation plan](RECOVERY_VALIDATION_PLAN.md) records the later memory-only archive recheck, native17/managed dependency blockers, exact conditional local commands and new disposable Supabase requirements. **No environment or restore was created/run.** Creating the test target and performing a restore require separate explicit approvals; the archive is not yet verified recovery.

1. Explicit approval of a named, isolated **disposable Ghumne recovery target**, its exact PostgreSQL major/platform baseline, restore scope, owner/role/extension handling and any resulting writes. No current other project/hosted database is approved for this.
2. Secure decryption under the owning Windows profile; verify original SHA before use. Review portable/off-site recovery and profile/key loss separately. Do not publish archive contents or keys.
3. A version-compatible Supabase recovery plan accounting for existing managed Auth/Storage/Vault/Realtime objects, extension versions, restricted managed owners and dependencies. Raw full-database replay into a live Supabase project is not an approved restore procedure. A local full-read success cannot prove it will work.
4. Controlled restore with errors treated as failures, then compare schema, rows/sequences, owners/grants/RLS, functions/triggers, extension-config data and application/Auth behavior. No automatic --clean/reset/drop or role/extension creation is allowed now.
5. Review external Storage file bytes, provider/SMTP/API/integration configuration, platform/Vault keys and global role coverage outside the single-database archive. Determine acceptable loss/downtime and owner acceptance. None of this is established by38 TOC entries or the backup file existing.

**Current assessment stays NO-GO for migration execution** until recovery decision/protection and exact native 001/bookkeeping approvals are resolved. See [the execution plan](MIGRATION_001_EXECUTION_PLAN.md).
