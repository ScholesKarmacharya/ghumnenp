# Ghumne cleanup approval packet - PREPARATION ONLY

**Target:** enyfguwoqhcprqeuhain. 001/history completed; 002 held. No live account, run packet or UUID has been created by this preparation. **GO for procedure review; NO-GO for execution.** Approving this scope before signup is distinct from approving actual resolved records before deletion.

## Records, permissions and expected effects

`U_T1/U_T2/U_G1/U_G2/U_A` mean actual newly returned UUIDs in the approved private manifest; `L` is its exact run label, `Q` its synthetic audit UUID, `F` its forbidden-probe audit UUID. These are symbols, not executable IDs or wildcard approvals. Actual identifiers and run-bound SQL hashes must be resolved and reviewed later.

| Order                          | Exact targets                                                                                               | Full-run effect                                                                           | Existing permission                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------- |
| Privileged roles               | user_roles tuples `(U_G1,agency,NULL)`, `(U_G2,agency,NULL)`, `(U_A,admin,NULL)` by user_id/role/granted_by | 3 DELETEs; independent verification, then old-A-JWT read-only revocation test             | Existing native postgres operator           |
| Application audit              | id=Q, actor=U_A, target=U_T1/profiles, agency NULL, expected action/metadata/reason=L                       | 1 DELETE if provisioned                                                                   | Existing native postgres operator           |
| Remaining application identity | Exact `(U_i,traveler,NULL)` tuples, then profiles.id=U_i                                                    | 5 traveler-role and 5 profile DELETEs                                                     | Existing native postgres operator           |
| Auth accounts                  | DELETE /auth/v1/admin/users/U_i, should_soft_delete=false, once per approved UUID                           | 5 hard deletes; preceding identity GET and HTTP200 acknowledging the same UUID required   | Existing private server-only Auth Admin key |
| Managed footprint              | Exact user_id set; refresh additionally by captured session_id; flow_state additionally linking_target_id   | Verify zero operational fixture records after cleanup; **no direct managed-table DELETE** | Native read-only inspection                 |

Native application stages have separate approved files/transactions, exact pre-state/count checks, 5s lock/60s statement/90s transaction/60s idle limits, COMMIT and independent postchecks. Credentials have broad underlying capabilities; fixed code/identifiers/approvals limit their use, not newly restricted credentials. No role, grant, extension, policy, configuration or ledger change is included.

All **33 reviewed FKs** remain guarded: 4 public RESTRICT, 24 Auth, 5 Storage. Child-first order is audit/roles, profiles, Auth users. Auth email identities/sessions/OTP cascade from users; refresh cascades through sessions. Unexpected MFA/recovery, OAuth/consent, SCIM/SSO/SAML, WebAuthn or Storage dependencies stop cleanup. Audit target, flow-state and refresh references also require logical checks. Storage/shared configuration is never deleted.

## Required guards and actual-record approval

1. Confirm a quiet window, correct target/TLS and fresh explicit READ ONLY snapshot: unchanged 001-only history/catalog/configuration, all33FKs, and no unexpected users, application records, outside references or managed orphans. Snapshot output returns only owned role/audit records; global guards detect others without dumping them.
2. Bind every UUID to acknowledged creation, absence before the run, exact approved email hash, immutable Auth/profile timestamps and L/fixture label. Metadata alone is insufficient. Preexisting users fail ownership proof; unknown records fail closed. Each Auth DELETE immediately repeats the identity proof through GET. No prefix/date-range deletion or adoption of uncertain creation responses.
3. Review exact tuples, current encrypted packet/bundle/inventory hashes and actual native SQL hashes. Future **local-only** inventory command, after a private run exists:

```powershell
.\scripts\Invoke-GhumneAuthApi.ps1 -Action CleanupInventory -RunId $run
```

This reports exact IDs/proofs/hashes, no addresses/passwords/keys/JWTs, zero hosted requests and executionAuthorized=false. Keep the report private. `F` must remain absent; a successful forbidden probe needs a new reviewed recovery scope, not expanded cleanup. Known partial creation uses N traveler/profile/Auth IDs, with no invented accounts or unprovisioned audit/privileged-role deletion.

## Failure handling and remaining risks

Every HTTP request checks approval expiry and checkpoints intent before transmission. Timeout, malformed JSON, wrong acknowledgement, unexpected response, identity mismatch or checkpoint failure stops without retry or the next DELETE. The final deliberately blocked-delete500 remains cause-inconclusive: after the retained-user GET, the stage is failed and stops; no subsequent mutation or automatic cleanup follows.

Partial HTTP cleanup is non-atomic. Preserve DPAPI state, reconcile read-only and separately approve a recovery packet; a failed/started stage cannot replay. Uncertain native COMMIT likewise requires inspection, never automatic replay. Final cleanup requires independent zero owned user/profile/role/audit/identity/session/refresh/OTP/flow counts and unchanged catalog/configuration; HTTP success alone is insufficient.

Guards exclude existing/unrelated users under the reviewed state and genuine ownership evidence. They cannot guarantee safety against a tampered operator context or dependencies added after a broken quiet window. Auth and SQL stages are not atomic together; a temporary Auth-without-profile interval exists. Service cascades/cleanup are untested. Other risks include privileged credentials, orphaned managed records and DPAPI profile loss. Emails, managed Auth/service logs, WAL/monitoring and sequence increments may persist; no log deletion/sequence reset. Backup is locally validated, **not restore-tested**; Free has no managed scheduled backup or spare project slot.

## Pending findings and approvals

Keep **SMTP delivery, recipient restrictions, controlled unused inbox and approved deployed confirmation configuration pending**. Auth Hooks remain None; CAPTCHA and leaked-password protection are confirmed disabled. Hosted Site URL is localhost with no additional redirects, unchanged. Canonical origin is owner-confirmed https://ghumnenp.vercel.app. Confirmation/POST/session proxy are implemented locally, but the matching build/template/settings have not been deployed/applied by this task. See [URL/protection review](URL_AND_PROTECTION_REVIEW.md). Never change unknown settings to get a pass.

The proposed explicit browser confirmation issues an additional T1 Auth session. Include it in creation/confirmation scope approval, use an isolated browser context, close it before later stages/snapshots and retain no browser token exports. Existing managed-footprint guards cover all owned user_id sessions, including this session; later T1 global signout covers its refresh session. Browser/session cleanup is still runtime-unverified. Email, Auth logs and sequence effects retain the existing nonerasable limitations. No cleanup selector/budget, actual-record approval or execution permission is expanded here.

Required approvals: cleanup procedure/retained-effects scope before creation; separately signup/email/confirmation, server accounts, role/audit provisioning and finite API tests; then actual manifest/file/hash-bound role cleanup, application cleanup and Auth hard deletion. Failures require reconciled recovery approval. Migration002 remains a separate later decision after verified cleanup.

[Full procedure](README.md) | [Prepared process-only PowerShell method](PROCESS_EXECUTION.md) | [Prepared source hashes](PREPARED_BUNDLE.json). This task made no hosted request/write and changed no execution policy.
