# Migration 001 decision and execution plan

**Bookkeeping completed — 2026-10-22:** [Actual ledger receipt](MIGRATION_001_LEDGER_PLAN.md#actual-execution-and-verification--2026-10-22): separately authorized file/hash, fresh guards passed; native exit0/COMMIT acknowledged at **03:36:37Z / 09:21:37 Nepal time**, read-only postchecks pass at09:21:56. Exactly one202610200001/identity row, correct inert source hash/standard structure/owner-only permissions; identity metadata unchanged except history flag true. **1/9 application migrations applied and recorded; 0/210 pgTAP. Do not rerun ledger or001. No further hosted write authorized.** Both source files remain unchanged. Older pending/absent-history/held examples below are historical.

## Migration 001 completed — 2026-10-21

**SUCCESS: native psql exit 0, COMMIT acknowledged at 16:58:58Z / 22:43:58 Asia/Katmandu. Read-only postchecks completed at 16:59:30Z / 22:44:30, exit 0, with no diagnostics in either operation.** Exactly `202610200001_identity.sql` ran once against `enyfguwoqhcprqeuhain`, approved/source/staged SHA-256 `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`. The owner explicitly accepted the documented untested-restore limitation. **Do not rerun 001.** Earlier pending/NO-GO/zero-migration statements below are historical pre-apply evidence and no longer describe 001's application status.

### Execution evidence and checks

- **Local before apply:** all-source/config/target/001-only staging guards and 41 focused unit tests passed. Native 18.4, pinned CA, source/staged file, encrypted archive and manifest hashes matched. Backup ACL and memory-only DPAPI plaintext hash checks passed; no backup or credential changed. The final native console repeated file/backup/manifest/CA checks and both offline target/staging guards before invoking psql.
- **Hosted before apply:** explicit read-only summary/presence/dependency/quiet-window checks completed at 16:54:12Z, exit 0/no diagnostics. All 18 summary and 10 dependency fields matched prior evidence. Auth users, Storage objects/buckets absent. Other active/open/idle-in-transaction client sessions, unknown client states, Auth-users relation locks and prepared transactions were all zero. The owner completed the private execution prompt subject to the continuing confirmed quiet window. These are snapshots, not guarantees against future external activity.
- **Exact authorized write:** reviewed native existing-role psql invocation below, one explicit staged 001 file; `sslmode=verify-full`, pinned CA, `postgres.enyfguwoqhcprqeuhain`, Tokyo Session pooler, session `lock_timeout='5s'` and `statement_timeout='60s'`, `-X`, private `--password`, `ON_ERROR_STOP=1`. Output contains two SET acknowledgements and 47 migration command tags from BEGIN through COMMIT, and configuration inserts of 1 and 8 rows. No retry, CLI token/resolver, role/extension creation, ledger or other migration command ran.
- **Hosted after apply:** a separate native connection with private password/verify-full/TLS 1.3 ran only the whole pinned postquery, exact prepared policy/constraint/later-pricing block and bounded presence query. Every SQL file used explicit BEGIN READ ONLY/local timeouts/ROLLBACK. Context confirms server 17.11, operator postgres, read-only on; no migration history yet.

| Post-001 check                          | Actual result                                                                                                                                                                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema/tables                           | private owned by postgres; exactly five public ordinary tables, all RLS enabled and not forced                                                                                                                                    |
| Indexes/constraints                     | Seven valid/ready indexes; all 19 constraints validated; four DELETE RESTRICT FKs; audit reason 2000, display name 100, HTTPS avatar and reconfirmation 1–365 checks match source                                                 |
| Functions/triggers                      | Five private helpers, four SECURITY DEFINER, all owned by postgres with empty search paths; two expected enabled row triggers with correct timing/event/target                                                                    |
| API/schema/table/column/function access | Checked effective permissions and direct ACLs match source; no unexpected PUBLIC/anon/service_role grants; authenticated only the reviewed table/column permissions, private USAGE and is_admin EXECUTE. No API CREATE on private |
| Policies                                | Six exact policy names/roles/commands and catalog expressions match reviewed own/admin rules; this is metadata, not a behavioral RLS test                                                                                         |
| Operational rows                        | One settings row with reconfirmation 30/inquiries false; eight expected retention categories, NULL duration/purge disabled/empty notes                                                                                            |
| Platform footprint                      | Five installed extensions and all six managed event triggers unchanged; no extension installed by 001                                                                                                                             |
| Later schema/data/history               | public.packages absent; zero later pricing helpers; Auth users/Storage objects/buckets absent; application migration ledger absent as expected                                                                                    |

### Stop and next approval

This original post-001 stop gate was subsequently satisfied only by the separate, successful bookkeeping authorization recorded above. It does not authorize replay or any later migration/test. Use the ledger receipt for the current history state.

**1/9 migrations applied; 0/210 pgTAP assertions executed. No more hosted writes are authorized.** Auth signup, effective API/RLS behavior, escalation, pricing and restore remain untested. service_role retains its pre-existing BYPASSRLS attribute, but 001 supplies it no object grants. No new dashboard exposure check was made; last owner confirmation remains public/graphql_public exposed and private excluded. Live marketplace reads/onboarding remain disabled. RecoveryVerified=false; the original archive remains a pre-001 snapshot, not tested rollback of a committed change.

**Next approval, only if the owner elects to proceed:** the separate [001-native-ledger-after-apply.sql](plans/001-native-ledger-after-apply.sql), SHA-256 `ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f`, on the same project. It creates the standard internal history schema/table/primary key, revokes API/PUBLIC access and inserts only version 202610200001/name identity with exact 001 source as inert text. It is not run. Review its guard and current state before any future execution; a later history error cannot undo committed 001. Freeze CLI push, 001 replay and 002–009 pending explicit reconciliation approval. Runtime tests require another separate scope.

Sanitized ignored evidence: `test-results/ghumne-read-only/execution001-20261021T165739Z-{status,post,results,policy-constraint-metadata}.json` and native apply/post output/diagnostics; fresh precheck prefix `preapply001-20261021T164148Z-*`, backup report `preapply001-backup-check.json`. Apply-output SHA-256 `47cd2d803889091eb5777356df4301d5fd5f13026d008eae3bb15a343927f508`; post-output SHA-256 `0ea743ee1dead298085f70f0ab77c008a78d4c7f7b3c8f24cf1049c803f04a47`. No passwords, keys, Auth/profile/audit/Storage record contents captured.

## Fresh read-only prechecks — 2026-10-21

**All six requested prechecks PASS. No hosted write is authorized or performed.** Native session completed at **16:15:07Z / 22:00:07 Asia/Katmandu**, exit 0 and no diagnostics. Only `\conninfo` and the three pinned summary/presence/dependency files below ran, with one private native password prompt. Every SQL file used explicit `BEGIN READ ONLY`, local timeouts/search path and `ROLLBACK`; both catalog results report read-only on. The startup default remains off and is not a safety guarantee.

- **Fresh hosted evidence:** project-specific pooler username `postgres.enyfguwoqhcprqeuhain`, expected host/port/database, unchanged pinned CA and selected `sslmode=verify-full`, TLS 1.3, server 17.11, session/operator `postgres`. No application relations/functions/policies, private schema, Auth application hooks or migration ledger. Auth users, Storage objects and buckets absent under the trusted existing operator. All 18 summary and 10 dependency fields exactly match prior evidence, including the same 44 relation entries, six managed events, extensions, privileges/default ACLs and named settings.
- **Fresh local evidence:** source/staged 001 hash remains `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`; stage contains only 001 and offline stage/target guards pass. Separate ledger and query/CA hashes unchanged. Encrypted archive and memory-only decrypted plaintext match recorded hashes; owner/SYSTEM ACLs intact; manifest readable, consistent and byte-identical to the existing receipt. Current manifest SHA-256 `c12dd49667ee25983eb97c4ab5ac24d4897438fa04a6824e17a720b0f89787c2`; no independent historical manifest checksum was recorded. Private backup/manifest unchanged; no plaintext archive saved.
- **Evidence files:** ignored `test-results/ghumne-read-only/refresh-20261021T161350Z-{status,summary,dependencies,comparison,results}.json` and `backup-refresh-20261021T161350Z.json`. No credentials or record contents captured. The host/project-specific authenticated username and prior dashboard evidence establish this target; the SQL expected-reference label alone is not identity proof.
- **Unverified limits:** no new dashboard exposure/provider/integration fetch, actual restore, Auth signup or RLS/API/pricing test. Managed event function metadata is unchanged; its future DDL behavior was not exercised. Three absence booleans do not establish complete emptiness, disposable status or no external consumers. Recovery remains unverified/account-bound, Free has no managed backup or spare project capacity, and broad default API grants remain an untested runtime concern.

**Execution remains NO-GO until separate explicit 001-only authorization with the recovery limitation reviewed and the intended quiet window/consumer impact confirmed.** Bookkeeping, remaining migrations and write-based tests stay held. No SQL source, role, extension, settings, credentials or project was modified. The earlier consolidated review below is historical where it says no fresh session/decryption was performed; this section records the newly authorized refresh.

## Current consolidated decision — 2026-10-21

This is the current approval packet. It supersedes earlier CLI/dry-run and disposable-environment proposals; those are not prerequisites or alternate execution paths for001. **Technical review: READY WITH PRECONDITIONS. Execution recommendation now: NO-GO, because no write authorization or informed recovery-risk decision has been given. RecoveryVerified=false.** Do not create/pause/delete projects, install a local server, change billing/settings or restore anything to obtain a test target.

### Confirmed project and capacity

The owner has now confirmed these dashboard findings; they were not independently re-fetched by this review:

| Item                        | Confirmed value                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| Project                     | ghumne / enyfguwoqhcprqeuhain, development use                                                      |
| Region                      | Northeast Asia (Tokyo), ap-northeast-1                                                              |
| Platform PostgreSQL version | 17.11.0.003; earlier actual SQL server_version17.11                                                 |
| Auth / PostgREST            | 2.1910 / 14.18                                                                                      |
| Organization                | ScholesKarmacharya's Org; FREE                                                                      |
| Capacity                    | Two active Free-project limit reached; **zero available slots**, confirmed by Supabase to the owner |
| Proposed recovery project   | **Blocked; do not create ghumne-recovery-pre001 or change any existing project to free capacity**   |

Earlier owner-confirmed API exposure remains public/graphql_public, private excluded, automatic new-table grants ON; no settings changed. A dashboard browser is not connected. A Supabase integration was discovered as available but not installed/connected; it has not been used against any project. No new hosted session ran in this consolidated review. The already completed native read-only and encrypted-archive checks are reused rather than repeated.

### Evidence boundaries

- **Local, revalidated:** exact source/stage/ledger hashes,001-only stage and nine-source/config/target manifest, SQL/function parsing, prepared read-only query safety and existing unit checks. Local checks do not compile/execute SQL on the server.
- **Earlier actual hosted read-only evidence:** native18.4/verify-full/private password prompt; explicit READ ONLY transaction on17.11; required Auth UUID key/function/privileges, no application/private/history objects, six managed events, broad public defaults, users/Storage objects/buckets absent at the snapshot. Source operator privileges do not certify API security. These are historical results and require freshness checks before a future write.
- **Completed backup evidence:** encrypted archive/TOC/full-read/38expected ordinary-table data entries/hash/ACL/DPAPI round trip and Acer memory-only decryption passed. At the backup snapshot Auth users, Storage objects/buckets and Vault secrets were0; platform service histories were82/91/74. No new dump/decryption/restore was repeated now.
- **Untested:** actual001execution, hook semantics, Auth signup/profile bootstrap, effective RLS/API permissions, prices/subscriptions and any restore. No important-data/disposable classification follows from zero selected business rows.
- **Actual hosted writes:** **none;0/9migrations and0/210pgTAP assertions**. No source/settings/role/extension/history/credential/project/billing change.

### Remaining risks and development-stage decision

| Severity                                        | Risk / mitigation and limit                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| High impact, unresolved                         | No tested restore or managed scheduled backup. A committed defect/project loss may need manual recovery, with no guaranteed success or recovery time. Preserve the existing encrypted archive and baseline; a transaction only protects uncommitted database changes.                                                                                                                |
| High for recovery                               | DPAPI CurrentUser depends on the original Windows account/profile/master keys. A copied `.dpapi` file alone does not establish independent off-device recovery. Keep the original/manifest/entropy/hash/private ACL; avoid profile/OS changes until account recovery is understood. No key/profile export or re-encryption is authorized.                                            |
| High for release                                | Signup trigger, RLS/ACLs/role escalation and broad default API grants are untested.001revokes named API/PUBLIC rights and enables RLS in one transaction, but inherited/owner privileges and managed hooks still need actual postchecks. Keep live queries/public onboarding disabled pending separately approved runtime tests.                                                     |
| Medium, potentially high if there are consumers | Attaching Auth FK/trigger takes locks; future signup can fail if bootstrap fails. Confirm a quiet window and no active consumers; use session lock_timeout5s/statement_timeout60s. Foreign keys also restrict future Auth/profile deletion. No existing-user backfill is included.                                                                                                   |
| Medium                                          | Disconnect around COMMIT or a later history error leaves status uncertain. Stop; inspect read-only. Never infer rollback from exit code alone, replay001, repair history or continue002–009 automatically.                                                                                                                                                                           |
| Unclassified until owner review                 | Database archives omit global role passwords/memberships/attributes, server/platform/provider/API/SMTP/integration settings and external Storage file bytes; encrypted values may depend on external keys. Archive entries do not prove complete row/extension-filter or restore coverage. The snapshot has no Vault rows, so no source Vault key transfer is needed for those rows. |

**Could001reasonably proceed without a restore test? Conditionally yes for this development-stage use.** It is additive, installs no extension/role, rewrites no existing user records, and keeps marketplace inquiries off. This is not an assertion that losing the project/settings is harmless. Before using any write approval: fresh read-only checks must still match the pre-001 baseline; the owner must confirm no important records or active consumers would be put at unacceptable risk, and explicitly authorize001with recovery still unverified. If reliable rollback/recovery is a requirement, the recommendation is **wait**. Do not install an impractical local platform or free quota by touching other projects. Understanding the Free plan/development purpose is not acceptance of these residual risks.

**Safest available Free-plan strategy:** preserve the immutable encrypted archive and existing Windows profile, exact SQL/config/baseline evidence, keep application reads/onboarding disabled, and defer001until the owner makes the bounded development-risk decision. A separately reviewed forward correction after a committed defect is a possible response, not tested recovery. An independently protected copy of the ciphertext/manifest would reduce single-disk risk, but a destination and its ACL/key/profile recovery must be reviewed first; no copy, key handling, restore, reset or teardown is performed here. Local full Supabase recovery is impractical; a new hosted target is currently unavailable and forbidden by the owner.

### Additional permitted read-only uncertainty reduction

Use existing whole files with `BEGIN READ ONLY`, local timeouts/search_path and final ROLLBACK: [summary](preflight/hosted-summary-read-only.sql), [bounded presence](preflight/hosted-data-presence-read-only.sql), [dependencies](preflight/hosted-001-dependencies-read-only.sql) and, if export scope needs refreshing, [backup coverage metadata](preflight/hosted-backup-read-only.sql). They do not create history, fixtures or extensions. Recheck same-project dashboard exposure/default grants and named nonsecret Auth/provider/redirect settings; record metadata/presence aggregates only. Review selected role inheritance/default ACLs, unexpected managed hooks/publications/foreign tables/active integration configuration without secret values. Counts cannot prove business importance or absence of idle external consumers; obtain the owner's confirmation.

**Do not rely on connection startup read-only protection:** default_transaction_read_only was observed **off** despite the requested option; explicit transaction_read_only=on is the verified boundary. No broad settings dump, function execution, Vault decrypted view, role-password field, connection secret or raw private records should be returned. Refresh once in the intended quiet window, rather than repeatedly re-exporting or treating stale snapshots as current. New data/objects/hooks or an uncertain result stop the approval workflow.

Exact future refresh command, prepared rather than repeated now. Every SQL file starts its own explicit READ ONLY transaction and ends ROLLBACK. Run only in a trusted Acer console, enter the existing password only at the native prompt, and inspect all three results. No startup read-only option or token-based resolver is involved:

```powershell
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$ErrorActionPreference = 'Stop'
$ghumneRefreshPsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$ghumneRefreshConn = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_001_readonly_refresh'
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count) { throw 'Review PG overrides; stop.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt').Hash -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'CA changed.' }
$ghumneRefreshVersion = & $ghumneRefreshPsql --version
if ($LASTEXITCODE -ne 0 -or $ghumneRefreshVersion -notmatch '\(PostgreSQL\) 18\.4$') { throw 'Client changed.' }
$ghumneRefreshFiles = @(
  @{Path='supabase/preflight/hosted-summary-read-only.sql';Sha='0e833ed417caf31df1d79a8991fda6223bf67b7df02afa211c517d7137f4389f'},
  @{Path='supabase/preflight/hosted-data-presence-read-only.sql';Sha='5a9d639ce181f961eafa1eaee43cdd3fee69983a0c53baf1f3b5dbdb7fa0c488'},
  @{Path='supabase/preflight/hosted-001-dependencies-read-only.sql';Sha='026216af79da7333bf3742843698476d02d260799c0e6cf9a61a10ecfe9e9f87'}
)
foreach ($ghumneRefreshFile in $ghumneRefreshFiles) {
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneRefreshFile.Path).Hash -ne $ghumneRefreshFile.Sha) { throw 'Read-only query changed.' }
}
& $ghumneRefreshPsql -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneRefreshConn --file ($ghumneRefreshFiles[0].Path) --file ($ghumneRefreshFiles[1].Path) --file ($ghumneRefreshFiles[2].Path)
if ($LASTEXITCODE -ne 0) { throw 'Read-only refresh failed; no apply/retry/workaround.' }
```

Expected native exit0, summary/presence/dependency results with database/userpostgres, server17.11 and transaction_read_onlyon; no application/private/history conflicts and no new business records. Preserve nonsecret UTC/context/hash/results. Error, absent/incomplete output, changed objects/settings/data or uncertain data importance stops any future apply. This command is not migration approval and contains no application/ledger SQL.

### Exact approval separation

1. **001 only:** project enyfguwoqhcprqeuhain; exact staged `202610200001_identity.sql`; SHA-256 d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1; native existing-role psql18.4/verify-full/private prompt; session-only lock_timeout5s/statement_timeout60s; successful fresh prechecks; informed acknowledgement that recovery remains unverified. Pause after001and read-only postchecks. No bookkeeping/002–009/signup/pgTAP/settings/role/extension write.
2. **History only, later:** after successful001postchecks, separately approve [001-native-ledger-after-apply.sql](plans/001-native-ledger-after-apply.sql), SHA-256 ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f. It creates the standard internal history schema/table+PK, revokes API/PUBLIC rights, and inserts only version202610200001/identity with exact001source as inert text. Its structural guard does not prove target identity/execution. It commits separately, is not part of001and has not run.
3. **Runtime tests, later:** separately approve exact synthetic Auth identities, RLS/API assertions and cleanup/foreign-key implications. They write even if rolled back. No real signup/admin bootstrap is authorized now. Pricing/multi-agency/210pgTAP need later approved migrations and an explicitly designated disposable fixture target, which is currently unavailable. Development use does not classify Ghumne as disposable.

Suggested future001approval wording, **not an approval already given**: “Authorize only migration001with SHA-256 d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1 on development project enyfguwoqhcprqeuhain through the reviewed native18.4/verify-full procedure, including5slock/60sstatement session limits, only if fresh read-only checks pass. I have reviewed that the encrypted backup has not been restored, is Windows-account-bound and does not guarantee recovery after a committed problem. Stop after001and read-only verification. No ledger, other migration or write-based test is approved.” This is bounded authorization, not consent to arbitrary data loss, cleanup, security release or other writes.

### One ordered workflow and expected results

| Step | Action / expected result                                                                                                                                                                                                                                   | Stop condition                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1    | Preserve backup/profile/manifest; review risk decision; no repeat archive export needed for this unchanged snapshot.                                                                                                                                       | Owner requires verified recovery or data/settings importance remains unresolved.                                           |
| 2    | Run local source/stage/all-nine/config/target/CA/client checks below. Source/stage hash exact;47statements; only001selected; ledger hash separate.                                                                                                         | Any hash/file/target/tool mismatch; no automatic regeneration/overwrite.                                                   |
| 3    | Fresh same-project explicit READ ONLY summary/presence/dependency review and owner quiet-window/consumer confirmation. Expected no app/private/history/hook conflicts and no new important records; current API exposure still public/graphql_public only. | TLS, privilege/query error, NULL/unknown, new data or changed hooks/defaults/consumers. No role/grant/settings workaround. |
| 4    | Obtain separate exact001-only approval with the recovery limitation understood.                                                                                                                                                                            | Existing permission remains review/read-only; silence/development-purpose confirmation is not approval.                    |
| 5    | Run the single native001invocation below, then exit. Expected BEGIN/config/DDL/COMMIT and native exit0.                                                                                                                                                    | SQL/timeout/disconnect/warning/uncertain result: stop; inspect read-only; do not retry automatically.                      |
| 6    | Run whole postcheck only after confirmed application. Expect five public RLS tables/seven valid indexes/five private helpers/four definers/two explicit row triggers/six policies/1+8configrows; unchanged managed events/extensions; no history yet.      | Counts/owners/grants/search paths/constraints/policy expressions/settings/exposure differ; no security pass claimed.       |
| 7    | Compare policy expressions and effective schema/table/column/function/PUBLIC/inherited privileges. Verify later package/pricing functions/tables remain absent; application live queries remain disabled.                                                  | Unexpected access/objects; no signup or pricing fixtures to force a passing result.                                        |
| 8    | Pause; seek separate ledger approval, then verify exactly one202610200001/identityrow only if executed successfully.                                                                                                                                       | Missing/unknown/extra history; freeze all later migrations and prepare a reviewed correction.                              |
| 9    | Prepare separately approved signup/RLS tests; later marketplace tests require the remaining schema and an approved disposable target.                                                                                                                      | Current no-fixture/no-other-project boundary;0/210remains not run.                                                         |

001has **two explicit application triggers**; PostgreSQL also generates internal foreign-key enforcement triggers and catalog/row-type objects. The advertised2trigger count excludes those internal implementation objects. Auth signup and pricing checks below are separate runtime gates, not assertions executed by a read-only metadata postcheck.

**Current local validation:**41/41focused preparation/preflight/native-plan tests pass; full offline SQL/PLpgSQL parsing passes for all nine migrations, both test suites, preflight files and the11statement ledger plan. Source/stage/all-nine/config/target/CA and five prepared read-query hash guards pass. All19PowerShell blocks in the six-document packet syntax-parse without running them; four prepared metadata-validation SQL blocks/24statements parse offline. Formatting/whitespace checks pass. No new database connection, archive export/decryption, signup, migration, restore or hosted test ran. Previous full application lint/types/build/browser results are historical; no app/SQL source changed in this consolidation.

Current recovery gate: [recovery validation plan](RECOVERY_VALIDATION_PLAN.md). Completed CurrentUser/hash/ACL/archive checks are preserved; restore remains unverified. Full native Windows recovery is impractical and Free capacity is exhausted. No disposable target, restore or quota workaround is authorized. No bookkeeping belongs in a pre-001 restore test.

Reviewed 2026-10-21, Asia/Katmandu. **NO-GO for hosted execution now.** A private encrypted native backup now exists and local archive checks pass; recovery/restore remain unverified. **Preferred execution is now native psql with the existing password and verified TLS, exactly 001**, avoiding the linked CLI resolver and unexpected roles. A separate standard-ledger plan is prepared below. Neither is authorized. No migration, role, extension, ledger, persistent hosted setting or record was changed.

Target: **enyfguwoqhcprqeuhain**, dedicated Ghumne development. Owner-confirmed Session pooler **aws-0-ap-northeast-1.pooler.supabase.com:5432**, database **postgres**, user **postgres.enyfguwoqhcprqeuhain**. Native psql 18.4/verify-full connection has succeeded. Only file **202610200001_identity.sql**, 6,918 bytes, 47 statements, SHA-256:

```text
d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1
```

## Evidence and limits

| Category                           | Confirmed                                                                                                                                                                                                                                                                                      | Does not establish                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Local                              | Exact source/stage hash, nine-file/config manifest, isolated stage containing only 001, target guard, SQL/function parsing, AST safety checks; installed CLI push/list help accepts the proposed flags                                                                                         | Migration semantic execution or runtime CLI connection behavior                                                     |
| Earlier hosted native reads        | PG17.11, explicit transaction read-only on; no application relations/functions/policies, private schema/application migration ledger/Auth signup hooks; users/objects/buckets all false; required privileges; six expected managed event triggers; broad public default grants                 | Whole-database emptiness, disposability, ordinary-user isolation, pricing/subscription behavior                     |
| Additional hosted read this review | Native exit0; Auth ID UUID/not-null/unconditional immediate unique key; auth.uid UUID; core UUID/time functions executable; managed function owners/search paths; limited session/role/database settings; managed relation inventory; Realtime publication has all_tables=false and no members | Secret/provider/SMTP settings, full function-body audit, records outside the three presence tables or restorability |
| Dashboard, owner-confirmed         | Exposed public/graphql_public, private excluded; automatic grants enabled; Free/no scheduled backup or timestamp                                                                                                                                                                               | Fresh independent dashboard verification or a manual backup                                                         |

Additional raw metadata: **test-results/ghumne-read-only/dependencies-20261021T134223Z.json**, query [hosted-001-dependencies-read-only.sql](preflight/hosted-001-dependencies-read-only.sql), SHA-256 **026216af79da7333bf3742843698476d02d260799c0e6cf9a61a10ecfe9e9f87**. Existing native catalog/presence/inventory artifacts remain in that ignored directory. Only metadata and three booleans have been returned, not private records/secrets.

**Correction to the earlier connection safeguard claim:** additional actual settings show **default_transaction_read_only=off**, although the connection requested on. Cause is not established. **transaction_read_only=on** inside the explicit BEGIN READ ONLY is confirmed. Do not count the startup option as an effective connection-wide guard on this route or remove transaction boundaries. All executed preflight files are AST-constrained to catalog/bounded reads, local search-path/timeouts and rollback. No setting was changed to investigate this. Session timeout/search-path values reflect this inspection, not a pristine database baseline.

Managed relations are present: auth 28, extensions 2, realtime 4, storage 8, vault 2. Auth, Realtime and Storage internal migration tables have positive catalog estimates (82/91/74); these are platform history, distinct from the absent supabase_migrations.schema_migrations. Other estimates often equal -1 (unknown). Vault secrets/decrypted-secrets exist as catalog objects; no contents or secret-presence probe was executed. **The project is not certified empty.**

## Complete effect review

The unchanged SQL is reviewed in full; [database review section16](../DATABASE_IMPLEMENTATION_REVIEW.md#16-final-migration-001-review-and-approval-checklist--2026-10-21) inventories every table field/constraint and function. Its complete effect classes are:

| Change                             | Consequence                                                                                                                                                                                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create private schema              | Revoke ALL from PUBLIC/anon/authenticated/service_role; authenticated gets USAGE only. No API CREATE permission, no hosted exposure-setting change.                                                                                                                                |
| Create public.profiles             | UUID PK/FK to auth.users(id), DELETE RESTRICT; bounded display name, optional HTTPS avatar, timestamps. No existing-user backfill.                                                                                                                                                 |
| Create public.user_roles           | Composite user/role key; traveler/agency/admin labels; profile FKs/DELETE RESTRICT; optional grant actor/time. These are application rows, not database roles. No administrator or role grant is seeded.                                                                           |
| Create public.marketplace_settings | One TRUE singleton row, reconfirmation30 within1–365, inquiries false. No public marketplace activation.                                                                                                                                                                           |
| Create public.retention_policies   | Eight named categories, NULL durations, purge false, empty notes. No deletion/retention job or final retention decisions.                                                                                                                                                          |
| Create public.audit_logs           | UUID key, actor profile FK/DELETE RESTRICT, optional agency/target UUIDs, action/table/reason/JSON-object metadata/time. Reason NULL or <=2,000 characters. No audit records; agency FK belongs to 002.                                                                            |
| Indexes                            | Five PK indexes plus tenant/time and partial actor audit indexes: seven total.                                                                                                                                                                                                     |
| Private helpers                    | is_admin, require_admin, bootstrap_profile, write_audit use SECURITY DEFINER; touch_updated_at uses INVOKER. All fix empty search_path. ALL execution revoked from PUBLIC/API roles; only authenticated is_admin EXECUTE restored.                                                 |
| Row triggers                       | BEFORE UPDATE profiles_touch refreshes profile updated_at; AFTER INSERT ghumne_profile_created on auth.users inserts an empty profile and traveler role, ignoring role/profile claims in user metadata.                                                                            |
| RLS/table ACLs                     | Enable RLS on all five, not FORCE; revoke ALL named API/PUBLIC privileges, then narrow authenticated grants within the same transaction. anon/service_role get no grants from 001. Owner/inherited privileges remain privileged.                                                   |
| Six policies                       | Own/admin profile SELECT; own profile UPDATE only display_name/avatar_url columns; own/admin role SELECT; admin settings/retention SELECT+UPDATE; admin audit SELECT. No direct API role/audit INSERT/UPDATE/DELETE. ALL settings policies do not add privileges absent from ACLs. |
| Transaction                        | Explicit BEGIN/COMMIT, non-idempotent CREATE statements. Nine configuration inserts only. No extension, database role, real user/agency/package, Storage mutation, publication membership, cron job, remote request, setting or billing change.                                    |

Dependencies: existing public/auth schemas; trusted Auth users UUID unique key and auth.uid(); anon/authenticated/service_role and trusted applying owner; SQL/plpgsql, core UUID/time/JSON/text functions. Storage/Realtime/Vault are not referenced by 001. btree_gist/pgtap are **not** prerequisites for 001; do not install them. All these checked core/Auth/privilege prerequisites are available on the observed PG17.11. Source syntax and semantics are compatible in review, but no hosted CREATE/INSERT/trigger/function invocation was tested.

Side effects/risks: DDL takes locks, including on auth.users when attaching the FK/trigger; no lock/statement timeout is embedded in 001. A quiet window matters. Future Auth inserts run the trigger and can fail if it fails; future Auth deletion is restricted while a profile references it. New identity tables become API-addressable in public, subject to ACL/RLS; private stays unexposed. Broad observed defaults are explicitly revoked before the same transaction commits. Four platform event triggers are extension-tagged;001 creates/drops no extension. Both unfiltered PostgREST watchers can run for its DDL and request schema-cache changes. Function bodies are not independently audited; do not disable hooks. These reviewed expectations are not runtime security proof.

## Recovery decision before any write

**Backup update:** [the performed private-backup procedure](MIGRATION_001_BACKUP_PROCEDURE.md) records native pg_dump 18.4 exit0,379,581 byte archive, local TOC/full-read exits0,38/38 ordinary-table data entries and byte-identical DPAPI decryption. Archive is outside Git with owner/SYSTEM-only ACL and CurrentUser encryption. Raw temporary files removed after encrypted round trips. This supersedes earlier no-export wording below; exact-PG17/platform restore, data/configuration/key coverage, portable Windows-account recovery and owner recovery decision remain unverified. A backup file is not a restore pass.

Proceeding without a verified restore path means committed defects, signup downtime, unintended access or project failure may require manual correction and could leave data/configuration unrecoverable. No reliable restore time or zero-loss promise exists. A transaction protects pre-COMMIT errors, not a successful commit, a lost acknowledgement or later writes. Source/hash/catalog records cannot restore Auth/Vault/provider/integration settings or future data.

Practical Free-plan strategy, **proposed only**:

1. Before application, confirm consumers/quiet window and refresh same-target metadata/presence. Preserve nonsecret baseline, exact migration bytes/hash/config manifest and a private inventory of required platform settings. Do not retrieve or paste secret values.
2. Prefer an owner-approved manual logical archive into owner-controlled encrypted storage outside Git/logs, using the existing native Windows tools. **Native tools are version-verified and the authorized private export/local checks completed; restore remains unperformed.** First review scope, permissions and managed-schema coverage. Do not turn RLS off or export role passwords; a filtered/denied/partial export must fail coverage review. No Docker/WSL or paid backup is required for this proposal.
3. Inspect archive integrity/contents locally. That alone is not a restore test. Native dump 18 can read server 17, but restoring output into an older-major server is not guaranteed; validate the intended PG17 restore procedure before calling it verified. A future named disposable recovery target and restore writes need separate approval; no other project is accessed now. Supabase-managed owners/objects/roles need a compatible platform recovery procedure, not a blind full restore.
4. Record coverage gaps: database archives omit external Storage file bytes and platform provider/SMTP/API secrets/settings/cluster roles; encrypted Vault data also depends on platform keys. Prior empty Storage snapshot is not continuing coverage. Keep secret recovery material under the owner's existing secret-management process, outside this repository/chat.
5. If no verified recovery path is established, the owner must make an explicit informed recovery decision before write approval. Understanding Free-plan limits or development use is not that decision. Until then **NO-GO**. No paid plan, reset, drop, restore or data-loss acceptance is implied; the separately authorized private export is recorded above.

[Native dump compatibility/coverage](https://www.postgresql.org/docs/18/app-pgdump.html), [Supabase backup limits](https://supabase.com/docs/guides/platform/backups).

## Historical native 001 command — completed once; DO NOT RERUN

The invocation in this section succeeded once at the timestamp above. It is retained as an execution record, not a future action. Only separately approved bookkeeping or other future work may write again.

Use existing **psql 18.4**, fixed Session pooler host/user, verify-full/public CA pin and native --password prompt. No Supabase login/link/token, Management API resolver, SET ROLE, password argument/env/file, extension or new database role is involved. Only one explicit staged file can execute; no glob/migration discovery. Reconfirm fresh read-only target/catalog/data/consumer findings and the recovery decision before approval.

Only after explicit001 target/hash approval, use a trusted interactive console. The two session SET commands below bound statement/lock waits for this connection; they do not change database/role/project defaults. They are future approved-session controls, not commands run by this review. Do not add --single-transaction around a file with its own BEGIN/COMMIT.

```powershell
Set-Location -LiteralPath 'C:\Users\Acer\Desktop\CODE\GhumneAd'
$ErrorActionPreference = 'Stop'
$ghumneNativePsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$ghumneNative001 = 'C:\Users\Acer\Desktop\CODE\GhumneAd\test-results\ghumne-first-migration\supabase\migrations\202610200001_identity.sql'
$ghumneNativeConn = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_native001'
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count -gt 0) { throw 'Unexpected PG overrides; stop.' }
$ghumneNativeVersion = & $ghumneNativePsql --version
if ($LASTEXITCODE -ne 0 -or $ghumneNativeVersion -notmatch '\(PostgreSQL\) 18\.4$') { throw 'Approved client changed.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt').Hash -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'CA changed.' }
foreach ($ghumne001Path in @('supabase/migrations/202610200001_identity.sql',$ghumneNative001)) {
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumne001Path).Hash -ne 'd144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1') { throw '001 changed.' }
}
npm.cmd run db:first:check -- --check-planned
if ($LASTEXITCODE -ne 0) { throw 'Stage/target/source manifest changed.' }
# HELD WRITE: only after explicit approval of001 and the session controls.
& $ghumneNativePsql -X --password --set=ON_ERROR_STOP=1 --dbname $ghumneNativeConn --command "SET lock_timeout='5s'; SET statement_timeout='60s';" --file $ghumneNative001
if ($LASTEXITCODE -ne 0) { throw 'Stop; inspect read-only before any retry.' }
```

Expected psql exit0 with completed file COMMIT; this alone is not security validation. Source001 installs no ledger. **Pause for the post-001 read-only query/matrix before bookkeeping.** Its migration_history_exists=false is expected on this native path until the separately approved ledger step. If001 fails/disconnects, never run bookkeeping/replay/002–009 automatically.

### Historical standard ledger command — completed once; DO NOT RERUN

Use the [completed dedicated receipt](MIGRATION_001_LEDGER_PLAN.md) for actual results and the remaining no-write boundary. The historical command below already succeeded once under explicit approval; it is not an authorized future action. Source-hash/column/table/schema verification passed. Do not run it again.

Prepared **[plans/001-native-ledger-after-apply.sql](plans/001-native-ledger-after-apply.sql)**, SHA-256 **ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f**. It is outside the migration-discovery directory and creates the standard internal **supabase_migrations.schema_migrations** shape: version text PK, statements text[], name text. [Pinned canonical field definitions](https://raw.githubusercontent.com/supabase/cli/v2.121.0/apps/cli/src/command-internal/migration-history.ts).

It checks operator/version/001 metadata and absent history schema before DDL, creates only that internal schema/table, revokes API/PUBLIC access and inserts **202610200001 / identity**. The exact approved001 source is retained as **one inert text-array element**, never executed by this file. No other version, repair/upsert/delete, seed ledger, role or extension. Local AST/hash checks verify the stored source and allowed effect types. This preserves standard history architecture; it is not an alternate business schema. It is a source-reviewed bookkeeping proposal, not an already executed/CLI-runtime-certified reconciliation.

Require explicit approval for this **additional file/hash/effects**, after successful001 metadata review. Do not silently mark a failed/unknown001 as applied. The guard raises an error before DDL on incompatible/previously provisioned state. No destructive history repair is provided.

```powershell
$ghumneLedger = 'C:\Users\Acer\Desktop\CODE\GhumneAd\supabase\plans\001-native-ledger-after-apply.sql'
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneLedger).Hash -ne 'ff89ee1c650654076feb535c2cea646e8adcf973c5de52fc7f0c5174f6e58b6f') { throw 'Bookkeeping plan changed.' }
# HELD WRITE: separate approval + successful001 postcheck required.
& $ghumneNativePsql -X --password --set=ON_ERROR_STOP=1 --dbname $ghumneNativeConn --file $ghumneLedger
if ($LASTEXITCODE -ne 0) { throw 'History step failed; do not retry/repair automatically.' }
```

After approved bookkeeping, the read-only history query must return exactly one row/version 202610200001/name identity. No API grants or exposed-schema setting should change.001 and bookkeeping have **separate COMMITs**; ledger failure cannot undo a committed001. Freeze all CLI pushes/002–009 until object/history state agrees. Owner may approve001 and this bookkeeping together by naming both hashes/effects, but the review pause still applies. Neither is authorized now.

## CLI alternative retired from this 001 packet

Only the explicit native one-file command above is proposed. No CLI login/link/token/resolver, CLI dry run, `db push`, migration repair/reset or workdir-wide discovery is required or authorized. Historical CLI proposals in older review checkpoints are superseded; their role/TLS side effects are not accepted. A different command can still select other migrations, so do not substitute one or append the ledger file to the001invocation.

## Post-001 verification — future, read-only

These queries are **not run now**. Use [hosted-001-post-read-only.sql](preflight/hosted-001-post-read-only.sql) only after application; [hosted-history-read-only.sql](preflight/hosted-history-read-only.sql) only when the ledger exists. Run each whole file. No private record fields are returned; settings/retention operational reads are guarded by RLS applicability. Never treat NULL/error as zero or disable RLS to complete a check.

```powershell
$ghumnePsql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$ghumneReadConn = 'host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10 application_name=ghumne_001_postcheck'
$ghumnePost = 'C:\Users\Acer\Desktop\CODE\GhumneAd\supabase\preflight\hosted-001-post-read-only.sql'
$ghumneHistory = 'C:\Users\Acer\Desktop\CODE\GhumneAd\supabase\preflight\hosted-history-read-only.sql'
if (@(Get-ChildItem Env: | Where-Object { $_.Name -like 'PG*' }).Count -gt 0) { throw 'PG overrides require review; stop.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt').Hash -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7') { throw 'CA changed; stop.' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumnePost).Hash -ne '32eab89500d6e9df2c2a8513ff2a40d188146c79eb3a197ca242aea68e027587') { throw 'Postquery changed; stop.' }
& $ghumnePsql -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneReadConn --file $ghumnePost
if ($LASTEXITCODE -ne 0) { throw 'Postcheck failed; stop.' }
```

Review the postquery JSON first. Only if its context confirms migration_history_exists=true:

```powershell
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $ghumneHistory).Hash -ne '0410d47787154d445fed47b3f9a9ac1b643835a8c9a7f89d787cdfc9e1425894') { throw 'History query changed; stop.' }
& $ghumnePsql -X --password --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --dbname $ghumneReadConn --file $ghumneHistory
if ($LASTEXITCODE -ne 0) { throw 'History check failed; stop.' }
```

Expected: five ordinary public tables/RLS on/not forced; trusted owners; seven valid/ready application indexes/validated FKs; five exact private helpers/four definers/empty paths; two enabled application row triggers; six expected policies; correct schema/table/column/function ACLs (including no PUBLIC/unexpected inherited access); settings1/default30/inquiriesfalse; retention8/NULL durations/purgefalse; unchanged extensions/managed hooks. **History must be absent after native001and before separate bookkeeping; only after approved bookkeeping expect202610200001/identity.** [Current cloud workflow](CLOUD_TEST_PLAN.md#one-current001workflow--held). Refresh dashboard exposure: public/graphql_public only, private excluded. Record native psql exit/result, UTC evidence/hash and comparisons. Stop after001and read-only verification. No signup, admin bootstrap, JWT simulation, live-query activation or pgTAP is included; these require later specific testing approval.

Also compare policy expressions using the following prepared read-only SQL after001; it has not executed. Expected six policies matching the reviewed source, five public ordinary tables and zero later pricing helpers/package table. This is metadata only, not a behavior test:

```sql
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_catalog.pg_policies
where schemaname='public' and tablename in
  ('profiles','user_roles','marketplace_settings','retention_policies','audit_logs')
order by tablename,policyname;
select n.nspname, c.relname, k.conname,
       pg_catalog.pg_get_constraintdef(k.oid) as definition
from pg_catalog.pg_constraint k
join pg_catalog.pg_class c on c.oid=k.conrelid
join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
  ('profiles','user_roles','marketplace_settings','retention_policies','audit_logs')
order by c.relname,k.conname;
select (select count(*) from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relkind='r') as public_ordinary_tables,
  pg_catalog.to_regclass('public.packages') is null as package_table_absent,
  (select count(*) from pg_catalog.pg_proc p
   join pg_catalog.pg_namespace n on n.oid=p.pronamespace
   where n.nspname in ('public','private')
   and p.proname in ('calculate_group_price','quote_package','package_visible','effective_plan'))
   as later_pricing_functions;
rollback;
```

The existing whole JSON postcheck already covers effective table/column/function/schema privileges, role flags, constraints, indexes, helper owners/definer flags/search paths and operational seed rows. Compare the additional constraint definitions with the source, including audit reason length2000, configuration1–365days and profile100character/HTTPS checks. Inspect unexpected PUBLIC or inherited rights, not just direct grants or policy counts. Avoid invoking application functions during this metadata check. Auth2.1910/PostgREST14.18 compatibility remains an actual runtime gate: a later separately approved synthetic signup must produce an empty profile and only traveler role, ignore hostile metadata, and exercise own/other-user access and denied role/audit writes. Account cleanup must respect DELETE RESTRICT. No such write is authorized now.

## Failure handling and final decision

On hash/target/extra-file/history/permission/timeout/TLS error, stop. Never weaken TLS, switch roles, add grants or edit settings to force progress. On SQL/connection error preserve nonsecret diagnostics, inspect catalogs/history with the read-only files, and do not infer rollback from a client error. A pre-COMMIT error normally rolls back file DDL/config rows; resolver/ledger effects may be outside that transaction. Connection loss around COMMIT leaves status unknown. Explicit file COMMIT followed by ledger failure can leave objects without history; do not replay001 or repair history automatically. After COMMIT, ROLLBACK cannot undo the file. [psql transaction/exit behavior](https://www.postgresql.org/docs/18/app-psql.html).

Postcommit defect: seek a reviewed, separately approved forward correction or verified restore. Trigger removal/down SQL/drop/reset/history repair/restore are all separate writes with impact review. Avoid real-user signup until trigger behavior has its own approved test. No recovery promise or destructive rollback command is provided.

**Earlier application validation:** formatting, zero-warning lint, strict TypeScript, all offline SQL/function/probe/ledger-plan parsing, **196 unit tests / 12 files** and production build passed at the previous checkpoint. Prior41browser passes and25PowerShell-block count are historical, not rerun totals for this consolidation. Current focused validation is recorded in PROGRESS.md. These local checks are separate from actual read-only export/local archive integrity and do not certify pgTAP/security/recovery.

## Final checklist

| Gate           | State / required action                                                                                                                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backup         | Private encrypted logical archive created; header/TOC/full-read/38 table entries/DPAPI round-trip pass. Keep its manifest/hash and owning Windows profile recoverable.                                                                              |
| Recovery       | NO restore test; PG18 archive-to-PG17/Supabase ownership/extensions/keys/settings/Storage/off-site coverage unverified. Owner recovery decision still required.                                                                                     |
| Target/source  | Same project/Connect host/user/CA,17.11 and unchanged001 hash. Refresh catalog/data/quiet-window evidence before a write; snapshot absence does not classify disposable.                                                                            |
| Execution      | Preferred native existing-role route has exactly one explicit001 file, verified TLS/private prompt, no CLI role resolver or stored credential. Explicit001+session-control approval absent.                                                         |
| Tracking       | Separate standard-ledger file/hash is prepared, unexecuted and separately approved. Preserve the post-001 review pause; freeze later migrations until recorded state agrees.                                                                        |
| Post-migration | Run whole read-only postquery; compare five tables/seven indexes/five helpers/two triggers/six policies/ACL/config rows/managed hooks/extensions; check exactly 001 ledger after bookkeeping. Metadata pass is not runtime security.                |
| Auth signup    | Real/synthetic Auth user creation is a separate write/test approval. Test profile/traveler bootstrap, ignored role claims, signup failures and DELETE RESTRICT behavior; no signup test ran now.                                                    |
| RLS            | Ordinary anonymous/authenticated-user API/JWT tests remain pending; operator dumps/metadata do not prove policies. Test own/other profile, role escalation, admin-only settings/audit and direct-write denial under separately approved test scope. |
| Marketplace    | All 210 pgTAP/multi-agency/pricing/subscription/inquiry tests need the later full schema and an approved disposable fixture target. Keep live marketplace queries disabled.                                                                         |
| Failure        | Pre-COMMIT rollback expected, connection loss/commit acknowledgement unknown until read-only inspection; no automatic replay/history repair/drop/reset/restore or continuation. Postcommit forward correction/restore each requires approval.       |

**Final: NO-GO for execution now; technically ready with the preconditions in the current consolidated decision.** No001source correction is required. The native one-file path avoids linked-CLI role/TLS uncertainty; a CLI dry run is not required. Free recovery-project capacity is0and native full-platform restoration is impractical. Proceeding without a tested restore can be reasonable only after the owner's informed bounded development-risk decision, fresh read-only/quiet-window checks and exact001/session-control approval. Later ledger and runtime writes need separate approvals. Hosted RLS/signup/pricing and recovery remain untested; **0/9migrations,0/210pgTAP**. Wait for authorization.
