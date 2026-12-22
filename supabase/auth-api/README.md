# Real Auth/API execution packet — HELD

Prepared 22 October 2026 for **ghumne / enyfguwoqhcprqeuhain** only. This packet is executable preparation, **not permission to run it**. No real Auth/API case, account creation, email, role provisioning or cleanup has executed. Migration 001 and its ledger are already applied; never rerun them. Migrations 002–009, all 210 pgTAP assertions and recovery restoration remain held.

The owner confirms **Auth Hooks: None**, **CAPTCHA disabled**, **leaked-password protection disabled**, hosted Site URL **http://localhost:3000**, no Additional Redirect URLs and default Supabase template display. Email signup/confirmation-required have prior read-only evidence. Canonical deployed origin is now owner-confirmed **https://ghumnenp.vercel.app**; this task did not deploy the new build or approve/change any hosted redirect.

Still pending: **SMTP Settings/delivery, recipient restrictions and controlled unused inbox**, plus deployment and separately approved URL/template configuration. The local checkout now implements `/auth/confirm`, explicit POST `/auth/confirm/verify` and `src/proxy.ts`; default templates cannot be assumed compatible. [Full URL/protection review](URL_AND_PROTECTION_REVIEW.md) gives the exact fragment-based [deployed template](templates/confirm-signup.html), local alternative and deployment prerequisites. The harness still rejects HTTP redirects and is not wired into application runtime. The [nonsecret dashboard record](dashboard-findings.json) distinguishes source implementation from unverified deployment and unchanged hosted settings.

Unknown values are never treated as disabled/enabled. An enabled CAPTCHA would require a separately reviewed workflow without disabling it. No hosted template, SMTP, protection or URL change is included. Public launch still needs reviewed abuse/password controls; finite tests are not their validation. The proposed manual T1 confirmation creates a browser session and requires its own signup/confirmation scope approval: use an isolated context, close it before native stages/snapshots, and account for all sessions by owned user_id. Actual-record cleanup approval remains separate from procedure approval.

## Files and offline verification

| File                                             | Purpose                                                                                                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `scripts/Invoke-GhumneAuthApi.ps1`               | Windows-account/ACL checks, masked credential input, DPAPI decryption and private child-process pipe; no psql invocation                                                       |
| `scripts/ghumne-auth-api.mjs`                    | Offline by default; explicit per-stage execution, encrypted checkpoints, generated SQL and read-only receipt import                                                            |
| `scripts/lib/auth-api-contract.ts`               | Strict manifest/settings/approval/vault validation, fixed target, ownership and stage guards                                                                                   |
| `scripts/lib/auth-api-http.ts`                   | Finite Auth/REST requests; genuine issued user JWTs for RLS; no automatic retry/refresh                                                                                        |
| `scripts/lib/auth-api-sql.ts`                    | Independent explicit READ ONLY snapshots and three narrowly scoped committed application-fixture stages                                                                        |
| `scripts/lib/auth-api-snapshot.ts`               | Fail-closed receipt/state validation; cleanup completion requires independent evidence                                                                                         |
| `supabase/auth-api/reviewed-identity.json`       | Nonsecret frozen catalog projection from the 14:10:45 Nepal read-only receipts: all 33 FKs, source hashes, grants, policies, triggers, defaults and configuration fingerprints |
| `settings.example.json`, `approval.example.json` | Incomplete local templates; cannot authorize or execute anything as supplied                                                                                                   |
| `src/tests/unit/auth-api-harness.test.ts`        | Offline guard, SQL parser, state-transition, redaction and HTTP simulation tests                                                                                               |

Safe local commands, from the repository root:

```powershell
node scripts/ghumne-auth-api.mjs plan
node scripts/ghumne-auth-api.mjs sql-preview
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run db:check
```

`plan` performs zero hosted requests and prints the deterministic SHA-256 of the execution bundle. Any executable/baseline/settings-template change changes that hash. `sql-preview` writes only synthetic example SQL to ignored `test-results/ghumne-auth-api-preview/`; **never execute those example files**. Generated SQL is parsed in unit tests with the PostgreSQL 17 parser, including PL/pgSQL. Parsing does not prove runtime semantics. No runtime harness is imported by application code or run by npm test/build.

`npm.cmd run test:auth` checks the built application locally with inert tokens and browser-intercepted successful verification responses; valid-token requests are never sent to Supabase. This is distinct from executing the real Auth/API packet. The source bundle below covers the CLI harness only, not the application build or email templates. The separately hashed dashboard findings record now contains the confirmed canonical origin; approvals/private run settings remain unchanged.

[Prepared bundle integrity record](PREPARED_BUNDLE.json): `bf299df2a45e0c1382b1bc4069d5e837198c5a33113606fd5b218d8d5d7dd00d`. This is a local preparation hash, not an execution approval. No actual run packet/accounts have been initialized. Future run-bound SQL has its own generated hash and separate approval. The original001/ledger/fixture-only-suite hashes remain unchanged.

Local evidence: synthetic Unicode input successfully completed the actual CurrentUser DPAPI encryption/decryption pipeline in memory under the owner context, without files, credentials or network. Sandbox DPAPI initially failed because its separate Windows profile was unavailable; this was not an Auth/database failure. The native PowerShell launcher parses successfully and avoids the .NET Framework-incompatible StandardInputEncoding setter. Its full private-directory/credential/live lifecycle has **not** executed. Current effective PowerShell execution policy is **Restricted**; no policy was changed or bypassed. The [prepared process-only RemoteSigned method](PROCESS_EXECUTION.md) supplies a future execution path without machine/user policy changes. It has not been launched; owner-session policy/provenance checks remain required. Do not work around a policy failure automatically.

## Private run setup — future local steps only

After the missing settings, exact confirmation method and cleanup scope are reviewed, prepare the private directory with the reviewed launcher in a permitted PowerShell context:

```powershell
.\scripts\Invoke-GhumneAuthApi.ps1 -Action PrepareDirectory
```

This action creates only `C:\Users\Acer\Documents\Supabase\GhumneAuthApi`, restricting its ACL to the reviewed Acer Windows SID and SYSTEM. Existing unexpected ownership, ACLs, junctions/symlinks or a different checkout/account stop the launcher. The existing encrypted pre-001 backup is untouched.

Create a **private copy** of settings.example.json inside that directory. Fill only owner-confirmed settings and five distinct, unused controlled addresses; no passwords/API keys. Do not use example/invalid addresses, assume plus aliases are permitted, or place this copy in Git. Approving cleanup scope/retained traces must happen before setting its approval booleans true. Then:

```powershell
$config='C:\Users\Acer\Documents\Supabase\GhumneAuthApi\settings.private.json'
.\scripts\Invoke-GhumneAuthApi.ps1 -Action Initialize -ConfigFile $config
# Set $run to the exact nonsecret runId returned by Initialize.
.\scripts\Invoke-GhumneAuthApi.ps1 -Action Status -RunId $run
```

Initialize makes **no hosted request**. It generates a timestamp/random run label, random audit/probe UUIDs and five strong random passwords. Each created user's actual returned UUID, exact email SHA-256, immutable creation time and run metadata must be proved before adoption. Preexisting/duplicate users cannot be adopted merely because their email or marker matches. Profiles' immutable timestamps are independently recorded. A user-editable marker alone is never cleanup authority.

The runtime packet is outside Git in `<private root>\<runId>\runtime.dpapi`. Its nonsecret manifest projection is separate from the encrypted vault containing addresses/passwords and issued access/refresh tokens. Keeping tokens encrypted between stages is a deliberate replacement for the earlier single-process memory-only plan; it permits the same genuine admin JWT to test database-backed role revocation without a new login. API keys are masked transient input only and are **not stored in the packet**. Plaintext exists temporarily in process memory/private input pipes; JavaScript strings cannot guarantee zeroization. No plaintext credential file, command argument, environment variable, request/response dump, HAR, debug trace or transcript is allowed. Protect the Windows profile and encrypted packet; DPAPI is account/profile-bound and is not off-device recovery.

`UpdateSettings` records reviewed findings locally only. It never modifies Supabase settings. Run it before preparing a stage approval; it changes the packet hash.

## Exact stage order and separate approval boundaries

Every stage needs a fresh quiet window, a successful independent read-only snapshot no older than 15 minutes, exact project/run/bundle/packet hashes, and the owner's explicit scope approval. A filled JSON approval file is an operator guard, **not a signature or a substitute for the owner's authorization**. Approval freshness is at most 30 minutes. Templates intentionally fail validation.

| Stage                     | Exact proposed writes / effects                                                                                                                                                    | Required gate                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Public signup             | One POST signup for T1, potentially one confirmation email; one deliberately refused preconfirmation password-login POST                                                           | Approved recipient/delivery/confirmation method, cleanup scope, quiet window; budget **2**                                         |
| Manual confirmation       | One owner-opened fragment link and explicit Confirm email POST through the approved deployed handler; creates a browser session/managed records                                    | Separate confirmation authorization; close isolated browser before later stages; never export link/OTP/tokens or capture bodies    |
| Server accounts           | Four Auth Admin POSTs, T2/G1/G2/A, confirmed email identities with run labels; no invite/send endpoint                                                                             | T1 confirmed in fresh snapshot; separate approval; budget **4**                                                                    |
| `provision-roles` SQL     | Three application role INSERTs (G1/G2 agency, A admin), one synthetic audit INSERT                                                                                                 | Exact generated file SHA-256 and nonce approved; five proven accounts; commit then independent `after-provision` snapshot          |
| API security              | Six password logins, one wrong-password attempt; profile edits/negative probes; metadata update/refresh; local/global logout; one deliberately blocked T2 Auth hard-delete request | Provisioning receipt and separate finite request approval; **100 non-GET requests**, including 12 normally rejected read-RPC POSTs |
| `cleanup-roles` SQL       | DELETE exactly the three privileged fixture roles                                                                                                                                  | Separate exact-file cleanup approval; independent `after-revoke` snapshot                                                          |
| `revocation-read`         | Three GETs with the saved, genuine A access JWT: settings, audit and foreign profile must become invisible                                                                         | Separate read-only stage scope, budget **0**; expired JWT is inconclusive, never trigger a new login                               |
| `cleanup-application` SQL | DELETE synthetic audit (1), remaining traveler roles (5), profiles (5), child first                                                                                                | Separate exact-file cleanup approval; independent `after-remove` snapshot                                                          |
| `cleanup-auth`            | Five Auth Admin hard-delete DELETEs for exact owned UUIDs                                                                                                                          | Application cleanup receipt and separate approval; budget **5** (or exact known-account count for approved partial cleanup)        |
| Final verification        | Independent explicit READ ONLY snapshot with zero operational fixture footprint                                                                                                    | `after-auth-delete` import; only then mark cleanup complete and clear vault passwords/emails/tokens                                |

Public/signup stages never provision application admin privileges. Auth Admin credentials are confined to lifecycle endpoints; ordinary REST/RLS tests use the public API key plus each genuine user token. Every JWT is checked through Auth GET /user before issuer/audience/subject/role/expiry/session claims are inspected; decoding alone is not treated as verification. No JWT signing secret is requested.

API coverage includes anon permission denial, own-row success, cross-user privacy, trusted before/after rereads around forbidden cross-user PATCH, protected column denial, direct profile/role/audit DML denial, admin-versus-agency/traveler reads, metadata role spoofing, invalid signatures, hidden schemas/RPCs, local/global refresh revocation and role revocation. **No existing configuration DML, including negative probes.** G1/G2 are application-role identities, not actual agencies; true agency isolation waits for 002. GraphQL, Storage, browser/SSR/Next routes, immediate access-token revocation and later marketplace policies are out of scope.

The blocked T2 delete is now the final mutation, after planned logouts. Generic Auth500/unexpected_failure plus a retained account is not proof of its FK cause. After an allowed read-only retained-user check, the harness records deletionCausePending and an unresolved delete.fk-cause case, marks the stage failed and stops. No subsequent mutation or automatic cleanup follows. Review safe FK/log evidence and a fresh native snapshot before a separate cleanup/recovery decision. This response is never an API-security pass. Refresh refusal requires a recognized refresh/session-not-found/expired code, not arbitrary 4xx.

## Native read-only snapshot procedure

Export is local only; it never invokes SQL:

```powershell
.\scripts\Invoke-GhumneAuthApi.ps1 -Action ExportSql -RunId $run -Stage snapshot -Phase current
```

Use the exact exported file and a unique receipt basename inside the private run directory. Verify the CA file SHA-256 remains `700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7`. Use the already reviewed psql 18.4 client and existing password, never token-based CLI connections that might create temporary roles:

```powershell
$psql='C:\Program Files\PostgreSQL\18\bin\psql.exe'
$connection='host=aws-0-ap-northeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.enyfguwoqhcprqeuhain sslmode=verify-full sslrootcert=C:/Users/Acer/Documents/Supabase/prod-ca-2021.crt connect_timeout=10'
$ca='C:\Users\Acer\Documents\Supabase\prod-ca-2021.crt'
if((Get-FileHash -LiteralPath $ca -Algorithm SHA256).Hash.ToLowerInvariant() -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7'){throw 'STOP: CA changed'}
# $sql is the exact exported snapshot path; $out/$err are new private receipt paths.
if($env:PGPASSWORD -or $env:PGSERVICE -or $env:PGOPTIONS){throw 'STOP: unexpected connection/credential override'}
$nativeArgs=@('--no-psqlrc','--set=ON_ERROR_STOP=on','--password','--no-align','--tuples-only','--field-separator=|','--dbname',$connection,'--command','\conninfo','--file',$sql)
& $psql @nativeArgs 1> $out 2> $err
$nativeExit=$LASTEXITCODE
# Enter the password only at the hidden native prompt. Never record that prompt.
.\scripts\Invoke-GhumneAuthApi.ps1 -Action ImportSnapshot -RunId $run -Phase current -OutputFile $out -ErrorFile $err -NativeExitCode $nativeExit
```

Each snapshot uses explicit BEGIN READ ONLY / local 3-second lock and 15-second statement timeouts / ROLLBACK. Startup default_transaction_read_only is not relied upon. Import requires exit 0, empty diagnostics, native conninfo proof of the exact pooler/user and TLS1.2/1.3, acknowledged ROLLBACK, PG17/postgres operator checks, exact001/ledger/catalog/configuration fingerprints, the full33-FK projection, all known fixture ownership and expected role/audit sets, and no unrelated Auth/Storage/application records or excluded feature dependencies. Use the exact phase after each SQL stage. New snapshots are mandatory between HTTP stages. This generated projection has been parsed/offline-tested, **not run against the hosted server**; unexpected platform drift stops it, never relax guards automatically.

## Future HTTP stage procedure — held

Copy approval.example.json to a unique private approval file. Populate the actual authorization reference, stage, exact current Status packet/bundle hashes, UTC timestamps, quiet-window confirmation and the table's exact budget. Set authorizedHostedWrite true only for an explicitly authorized write stage. Failed cases require a separately approved cleanup decision and recoveryAfterFailure true; they never authorize more tests.

```powershell
# Future example only: use the actual separately approved stage and private approval.
.\scripts\Invoke-GhumneAuthApi.ps1 -Action Run -RunId $run -Stage public-signup -ApprovalFile $approval -Execute
```

Before actual cleanup, generate and review the local-only CleanupInventory report described in the [concise cleanup approval packet](CLEANUP_APPROVAL_PACKET.md). Each hard-delete now revalidates UUID/email hash/creation time/run/label through Auth Admin GET and requires HTTP200 naming that same UUID. Approval expiry is checked before every HTTP request.

This requires private masked API-key prompts. Keys, passwords, JWTs and response bodies are never printed. The only HTTP origin is https://enyfguwoqhcprqeuhain.supabase.co; redirects are errors, TLS verification remains enabled, unreviewed Node startup/TLS/proxy overrides stop the launcher, request timeout is 10 seconds. No new roles, extensions, migration ledger or settings are created. Before each request, the encrypted packet records intent. Any timeout/error/assertion/checkpoint failure stops without retry; an uncertain creation must be reconciled read-only before any cleanup or manifest amendment. The same stage/case cannot replay.

## Future native provisioning/cleanup procedure — held

Export only the one requested stage, inspect every line and request separate exact-file/hash approval. Do not concatenate files or use CLI push/repair/test commands.

```powershell
.\scripts\Invoke-GhumneAuthApi.ps1 -Action ExportSql -RunId $run -Stage provision-roles
# $sql/$approvedSqlHash/$optIn are the exact approved generated path, SHA-256 and sessionOptIn.
if((Get-FileHash -LiteralPath $sql -Algorithm SHA256).Hash.ToLowerInvariant() -ne $approvedSqlHash){throw 'STOP: file changed'}
if($optIn -notmatch '^ghumne-authapi-\d{8}T\d{6}Z-[a-f0-9]{16}:(provision-roles|cleanup-roles|cleanup-application):[a-f0-9]{32}$'){throw 'STOP: invalid exact stage opt-in'}
$optInSql="SET ghumne.auth_api_approval = '$optIn';"
if($env:PGPASSWORD -or $env:PGSERVICE -or $env:PGOPTIONS){throw 'STOP: unexpected connection/credential override'}
if((Get-FileHash -LiteralPath $ca -Algorithm SHA256).Hash.ToLowerInvariant() -ne '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7'){throw 'STOP: CA changed'}
$nativeArgs=@('--no-psqlrc','--set=ON_ERROR_STOP=on','--password','--dbname',$connection,'--command',$optInSql,'--file',$sql)
& $psql @nativeArgs 1> $out 2> $err
$nativeExit=$LASTEXITCODE
```

The session-only opt-in is deliberately a single PowerShell array argument. No nested launcher quoting, additional SQL file, `--single-transaction` wrapper or permanent database setting is used. The generated file has explicit BEGIN, one guarded DO block and COMMIT with **5s lock /60s statement /90s transaction /60s idle-in-transaction** limits. Every precondition precedes DML; exact row counts are checked in the same transaction. It locks only already-proved synthetic parent rows, checks no other active client transaction, and modifies no Auth-managed table directly. It has no DDL, configuration DML, cascading delete, TRUNCATE, trigger disable or RLS bypass changes.

Require native exit0, no unexpected diagnostics and explicit COMMIT acknowledgement; then use a **separate connection** for the appropriate read-only post snapshot. On failed/uncertain COMMIT, STOP, preserve encrypted packet/receipts, inspect read-only and request a reconciled decision; do not replay. Expected pre-state and row-count guards reject a duplicate stage even if its local receipt was lost. A cleanup failure cannot silently resume the same HTTP stage; partial acknowledged/uncertain operations need an independently reviewed recovery packet and separate authorization.

## Cleanup dependencies and residual risks

The frozen baseline includes every one of the **33 reviewed FKs**, not just the public edges.

| Reviewed group | Count | Cleanup implication                                                                                                                                                                                                                               |
| -------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application    | 4     | Audit actor, role user/grantor and profile/Auth edges are RESTRICT; audit target UUID also needs a logical check                                                                                                                                  |
| Auth           | 24    | Email/session/OTP cascades are relevant; refresh cascades via sessions. MFA/recovery, OAuth/consent/client, SCIM/SSO/SAML and WebAuthn edges are excluded features: unexpected dependencies stop cleanup, never delete their shared configuration |
| Storage        | 5     | Bucket/object/multipart/vector dependencies are unrelated to these identity cases; no Storage fixture/delete is allowed                                                                                                                           |

Every future native stage compares the full inventory, helper source hashes, ACL/RLS, triggers, defaults and configuration to the reviewed snapshot. Any later migration or Auth platform FK change is a stop condition.

1. Remove only manifest-seeded admin/agency roles; check genuine old-JWT read revocation before expiry.
2. Remove the exact synthetic audit, then traveler roles, then profiles. profiles→auth.users and roles/audit actor→profiles are RESTRICT. No broad prefix/time-range deletion. Audit target_id and granted_by logical references are also guarded.
3. Only then use Auth Admin hard-delete for each recorded UUID. Auth identities/sessions/one_time_tokens have user CASCADE paths; refresh_tokens has session CASCADE. The two layers cannot share one atomic transaction. Keep the quiet window through the temporary Auth-without-profile interval and final verification.
4. Verify refresh records by both text user_id and captured session_id; verify identities/sessions/OTP, user_id/linking_target_id flow-state references and no unexpected SCIM/MFA/OAuth/passkey/Storage dependencies. Sessionless refresh/flow states and unowned records stop the operation. Never directly erase Auth-managed rows or reset sequences to make cleanup pass.
5. If only a known subset of accounts was created, unprovisioned cleanup renders exact N traveler/profile deletes, no audit/privileged-role deletion, then N Auth deletes. Unconfirmed T1 can be cleaned this way under separate recovery approval. An unknown creation response, unexpected successful negative probe or partial cleanup is not adopted/erased automatically; reconcile read-only and approve a new exact recovery scope first.

**Cleanup is structurally prepared, not runtime-proven.** Auth service behavior, managed sessionless/flow records, settings, stale/expired tokens and platform changes can still prevent complete operational cleanup. Expected persistent traces include the confirmation email, Auth audit/service logs, monitoring/WAL, and refresh sequence increments. auth.audit_log_entries has no user-deletion FK; SCIM uses SET NULL; flow_state has no user FK. No managed log deletion or sequence rewind is authorized. A generic blocked-delete error remains inconclusive. Free has no managed scheduled backup, the existing encrypted pre001 archive is locally validated but not restore-tested, and the project quota prevents a new Free disposable project. This test packet changes none of those recovery limits.

**Decision: GO for offline preparation; NO-GO for hosted execution now.** Resolve SMTP/recipient/inbox findings, the deployed HTTPS origin/confirmation flow and local launcher execution context, approve cleanup/retained-effect scope first, then separately authorize public signup/confirmation, server creation, role/audit provisioning, finite Auth/API lifecycle/probes, role removal/revocation reads, application removal and Auth deletion against actual run-bound files/hashes. No approval of this document authorizes any of those writes or migration002.

Primary protocol references: [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys), [Auth error codes](https://supabase.com/docs/guides/auth/debugging/error-codes), [Auth Admin deletion](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser), [logout semantics](https://supabase.com/docs/reference/javascript/auth-signout), [Auth audit retention](https://supabase.com/docs/guides/auth/audit-logs). The mock tests validate harness behavior, not these hosted services.
