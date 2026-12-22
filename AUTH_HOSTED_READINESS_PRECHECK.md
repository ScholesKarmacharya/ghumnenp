# Hosted Supabase readiness precheck

Date: 4 November 2026. Intended project: **`enyfguwoqhcprqeuhain` only**.

**Local integrity PASS. Hosted inspection NOT ESTABLISHED. Controlled real Auth testing and deployment remain NO-GO.** No hosted SQL, Auth/Data API request, login/signup, email, settings change or other hosted write occurred. The access gate stopped this audit before hosted inspection; UNKNOWN is not a failed security test or evidence that configuration is absent.

## 1. Fresh local integrity evidence

Selected candidate: **`ghumne-auth-20261104-fc55ec666e63-9d70d3c9-e4d3-44e8-a6b7-8a157febf101`**.

| Item                         | Fresh result                                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application                  | All **138** manifest-pinned application files rehashed successfully; exact sealed tree has 144 files including packaging metadata                               |
| Separate verification packet | All **139** input hashes verified; exact separate tree has 144 files including its metadata                                                                     |
| Manifest hashes              | Application `fc55ec666e631a478ae4fad4c0a66be8828c58ce9edeac805f5ff9ee960e80d0`; verification `b6363335908c809814dceec88e2fb0b0451ec3574347cfd6ee46759df9c8337c` |
| Seals                        | Application `f574d82dac428f629fbdf960a472654111d629578c80e439d7e6456866b359da`; verification `c022ef72a60f6763dd14844c1412d22932e2fc6c72793a2292c3c06d1cd4f1f0` |
| Archive                      | SHA-256 `13cf267baeb0e8da0a5a36af066f9f92a50c9bb1d99f4956d645a2510e217803`; existing independently reproduced ZIP still has the same hash                       |
| Frozen release               | HEAD `ad0eaced8b15e5edeb2ab175b98b283f93252da5`, Git-clean; all **169** recorded files freshly rehashed against the earlier baseline; index unchanged           |
| Construction/build           | None performed; no sealed source, manifest, packet or archive modified                                                                                          |

The integrity receipt is [local-integrity.json](build/auth-hosted-readiness-precheck-40a83180-eed1-45ae-a09a-d82fc5eb2f26/local-integrity.json). Exact included paths and per-file hashes remain in the sealed manifests, linked from [AUTH_IMMUTABLE_CANDIDATE_REVIEW.md](AUTH_IMMUTABLE_CANDIDATE_REVIEW.md). This audit checked existing reproduction evidence and both ZIP hashes; it did not create another archive or rerun builds/tests.

The candidate's previous local results remain **historical**: 881 unit tests, 55 connected actual-handler Auth mock tests, 182 release browser checks, 30/30 touch and 30/30 history repetitions, plus build/static/network/output checks. They are not hosted evidence or new executions in this audit. Windows read-only/ACL seals protect against ordinary writes, not an owner or administrator deliberately removing protection. Earlier lost ignored artifacts remain unrecovered.

## 2. Access preflight and stop decision

**Fresh hosted project identity: NOT VERIFIED.** The intended reference matches the local development-target profile and the user's instructions; a local file does not authenticate the remote server.

- Native `psql` **18.4** is present at `C:\Program Files\PostgreSQL\18\bin\psql.exe`, but no active psql process or configured connection/session was observed. Supabase CLI was not found on PATH.
- Relevant process connection/password/token variables were absent. Only presence was recorded; no credential values were requested or printed. This is not proof that the user's computer has no saved credentials elsewhere; no credential-store search was attempted.
- No Supabase connector was available. The computer-use runtime failed before dashboard enumeration: `failed to write kernel assets: The system cannot find the path specified. (os error 3)`. No browser state, project or setting was inspected. This does not establish whether the user has a dashboard open.
- Historical instructions describe a verified-TLS connection using the database owner. That is not an available authenticated read-only session, and it was not opened as an elevated workaround. No private password prompt, token login, temporary role, service-role credential or alternative project was used.
- **Hosted requests: 0. Hosted SQL queries: 0. Hosted writes: 0.** Permission scope for this audit was local file/hash inspection only. Hosted inspection stopped here as instructed.

Receipt: [access-preflight.json](build/auth-hosted-readiness-precheck-40a83180-eed1-45ae-a09a-d82fc5eb2f26/access-preflight.json). Do not run the old pre-001 empty-database checks: their expected state is obsolete, and this task does not authorize private-record inspection.

## 3. Auth configuration comparison

Every **current hosted value below is UNKNOWN / not inspected**. The historical column preserves provenance; it is not a fresh confirmation. There are no newly confirmed hosted matches or mismatches.

| Setting                              | Historical owner/read-only evidence                                                                       | Candidate expectation or remaining prerequisite                                                                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project/environment/version          | Dedicated development Ghumne; Tokyo; PostgreSQL 17.11; Free                                               | Reconfirm reference before any hosted inspection; do not infer identity from database name `postgres`                                                                                   |
| Email/password signup                | Email signup enabled; email confirmation required                                                         | Both must be confirmed; document any other signup restrictions                                                                                                                          |
| Password policy                      | Minimum length and required character groups never verified                                               | Record actual values; never use the labeled mock policy as hosted configuration; live signup/reset gates stay closed                                                                    |
| Auth Hooks                           | Owner confirmed None                                                                                      | Reconfirm None; review any unexpected hook before accounts or emails                                                                                                                    |
| Site URL                             | `http://localhost:3000`                                                                                   | Proposed canonical Site URL `https://ghumnenp.vercel.app`; potential mismatch if historical value persists                                                                              |
| Redirect allowlist                   | None                                                                                                      | Proposed exact `https://ghumnenp.vercel.app/auth/confirm` and `https://ghumnenp.vercel.app/reset-password`; potential mismatch if still absent                                          |
| Signup/recovery templates            | Local proposals, installation not verified                                                                | Compare installed templates with the TokenHash fragment contracts below; default template display proves neither installation nor delivery                                              |
| SMTP/readiness                       | SMTP Settings tab and recipient restrictions unverified                                                   | Built-in/custom delivery type, permitted recipients, controlled unused inboxes and sender readiness; configuration inspection cannot prove email delivery                               |
| OTP expiry and rate limits           | UNKNOWN                                                                                                   | Actual email/signup/recovery/verification limits and expiry; plan bounded requests without changing limits                                                                              |
| Session/JWT settings                 | UNKNOWN                                                                                                   | JWT lifetime, inactivity/time-box limits where available, refresh rotation and reuse window; mark unavailable controls UNKNOWN                                                          |
| CAPTCHA / leaked-password protection | Both last owner-reported disabled                                                                         | Reconfirm; assess abuse risk. Enabling CAPTCHA would require a separately reviewed application integration; no toggle/billing changes implied                                           |
| Production application configuration | Two public variable names/scopes owner-confirmed; masked values not independently associated with project | `NEXT_PUBLIC_SUPABASE_URL` must target this reference; publishable-key provenance privately checked in this project. Never reveal values or substitute service-role keys                |
| Application server gates             | Production assignment unverified                                                                          | Reviewed `GHUMNE_SIGNUP_CONFIGURATION`, `GHUMNE_RECOVERY_CONFIGURATION`, `GHUMNE_ACCOUNT_CONFIGURATION`; verify names/assignment privately, without printing values or activating gates |

Installed-template compatibility must be checked privately against:

- Signup proposal: `https://ghumnenp.vercel.app/auth/confirm#token_hash={{ .TokenHash }}&type=email`.
- Recovery proposal: `https://ghumnenp.vercel.app/reset-password#token_hash={{ .TokenHash }}&type=recovery`.
- HTML encodes the separator as `&amp;`. These are template placeholders, not real links. The application removes the fragment after hydration and requires explicit submission. Provider `/verify` query links, PKCE callbacks and access-token fragments are not interchangeable with this contract.
- Source proposals: `supabase/auth-api/templates/confirm-signup.html` and `supabase/auth-api/templates/reset-password.html`. Do not save them to Supabase in this audit.
- Localhost callback entries belong to a separately approved development flow. The sealed application's production mutation Origin remains the canonical HTTPS origin; immutable Vercel hostnames and localhost must not be used to bypass it.

## 4. Database/RLS comparison

**Current migration ledger, object definitions, ownership, grants, API exposure and policies: UNKNOWN.** Historical evidence records only `202610200001 / identity`, migration 001 and bookkeeping applied, and fixture-only I01–I14 passed with rollback. No fresh query supports that state today. Migrations 002–009 are unnecessary for this traveler Auth candidate and remain on hold.

Reviewed local migration 001 hash: `d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1`. Expected metadata from that SQL:

| Boundary             | Expected definition; must be compared with hosted metadata                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tables               | `public.profiles`, `user_roles`, `marketplace_settings`, `retention_policies`, `audit_logs`; RLS enabled on all five                                                                                                                        |
| Profiles             | UUID `id` references `auth.users(id)` with DELETE RESTRICT; `display_name`, nullable HTTPS `avatar_url`, `created_at`, `updated_at`; display name maximum 100 characters                                                                    |
| Role ownership       | `user_roles.user_id` and nullable `granted_by` reference profiles; roles constrained to traveler/agency/admin; no client role provisioning                                                                                                  |
| Profile policies     | `profile_read`: self or admin; `profile_update`: self USING and WITH CHECK                                                                                                                                                                  |
| Other policies       | `role_read`: self/admin; `settings_admin`, `retention_admin`: admin; `audit_admin_read`: admin SELECT; six policies total                                                                                                                   |
| Effective API grants | Authenticated profile SELECT and column UPDATE only for `display_name`, `avatar_url`; role SELECT, no role writes; settings/retention SELECT/UPDATE still constrained by admin RLS; audit SELECT constrained by admin RLS, no direct writes |
| Functions            | `private.is_admin`, `require_admin`, `touch_updated_at`, `bootstrap_profile`, `write_audit`; empty search paths; restricted execution, with authenticated EXECUTE on `is_admin` only                                                        |
| Triggers             | `auth.users.ghumne_profile_created` AFTER INSERT invokes bootstrap; `public.profiles.profiles_touch` BEFORE UPDATE timestamps profiles                                                                                                      |
| Creation/deletion    | Bootstrap creates profile and traveler role without trusting user metadata. Auth deletion is restricted through profiles; exact child-first cleanup must be approved before accounts                                                        |
| API schemas          | Historically `public`, `graphql_public` exposed; `private` unexposed. Authenticated USAGE on private for the policy helper is not Data API exposure                                                                                         |

Inspect effective inherited/PUBLIC and column grants as well as explicit table ACLs. Broad platform defaults must not be mistaken for permission to bypass RLS. The app edits only display name, although SQL permits an owner's valid avatar update. Admin SQL reads can be broader than the self-only traveler DAL. This task does not inspect role memberships assigned to actual users.

Metadata can establish definitions, not signed-JWT/API authorization, successful bootstrap, revocation or safe cleanup. No privileged session should simulate an ordinary user, and no anonymous profile API probe should be used to discover potentially exposed records in this precheck.

## 5. Exact manual checks to complete the access gate

Use the existing dashboard login only. Navigation labels can vary; report the actual nonsecret findings and observation date. If a control is inaccessible, report UNKNOWN. Do not reveal keys, SMTP credentials, tokens, email addresses, real confirmation/recovery links, user rows or logs containing personal data. Do not use Save, Reset, Send, Test, Invite or Create actions.

1. **Verify identity first:** open Ghumne's known dashboard project path `/project/enyfguwoqhcprqeuhain`; Project Settings → General: confirm full reference, name and development purpose. Report reference/name/region only. Stop on any mismatch; do not open another project to investigate.
2. **Authentication → Sign In / Providers → Email:** report email/password enabled status, signup enablement/restrictions, confirmation required, password minimum length, exact required character groups and OTP expiry. Do not guess policy values from a blank or masked field.
3. **Authentication → Auth Hooks:** report None or enabled hook names/types, not URLs or secrets.
4. **Authentication → URL Configuration:** report exact Site URL and redirect entries. Compare with section 3; do not edit.
5. **Authentication → Email Templates:** inspect Confirm signup and Reset password privately. Report whether each matches the proposed path, fragment TokenHash and type, plus any tracking/rewrite behavior known to be enabled. Do not generate a preview with a real token or send a test email.
6. **Authentication → Email / SMTP Settings:** report built-in/custom/UNKNOWN, whether sender setup is complete, recipient restrictions and whether two controlled unused test inboxes are available. Do not share addresses, SMTP usernames/passwords, API keys or mail content. Delivery remains untested.
7. **Authentication → Rate Limits, Attack Protection, Sessions:** report displayed nonsecret numeric limits/expiry/rotation values, CAPTCHA enabled status and leaked-password protection status; unavailable controls stay UNKNOWN. Do not change plan or protection settings.
8. **Project Settings → Data API:** report exposed schema names, extra search path and automatic exposure setting. `private` must stay unexposed. Do not change a checkbox. Do not open table row previews.
9. **Metadata access:** only after identity is established, use an existing approved authenticated catalog-read session. The following queries are a **prepared manual packet, NOT executed here**, and do not establish access permission by themselves. If such a session is unavailable, stop with metadata UNKNOWN; do not grant rights, log in as a more privileged role, install a CLI/extension or supply a service key to fill the gap.

In that approved session, execute the transaction start first and confirm `transaction_read_only = on` before the metadata SELECTs. Use strict stop-on-error in the existing client. Startup `default_transaction_read_only` was previously ineffective and is not a substitute.

```sql
BEGIN READ ONLY;
SHOW transaction_read_only;
SELECT current_database() AS database_name,
       current_user AS inspection_role,
       current_setting('server_version') AS server_version;

-- Definitions only: never SELECT rows from profiles/user_roles/Auth/Storage.
SELECT n.nspname AS schema_name, c.relname, c.relkind,
       c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS force_rls
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname IN ('public', 'private')
  AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
ORDER BY 1, 2;

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'profiles'
ORDER BY ordinal_position;

SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname IN ('public', 'private')
ORDER BY schemaname, tablename, policyname;

SELECT n.nspname AS schema_name, p.proname,
       pg_catalog.pg_get_function_identity_arguments(p.oid) AS arguments,
       p.prosecdef AS security_definer, p.proconfig, p.proacl,
       md5(pg_catalog.pg_get_functiondef(p.oid)) AS definition_fingerprint
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'private' AND p.prokind = 'f'
ORDER BY 1, 2, 3;

SELECT n.nspname AS schema_name, c.relname, t.tgname, t.tgenabled,
       pg_catalog.pg_get_triggerdef(t.oid) AS definition
FROM pg_catalog.pg_trigger t
JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE NOT t.tgisinternal
  AND ((n.nspname = 'auth' AND c.relname = 'users'
        AND t.tgname = 'ghumne_profile_created')
       OR (n.nspname = 'public' AND c.relname = 'profiles'))
ORDER BY 1, 2, 3;

SELECT grantee, table_name, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'user_roles', 'marketplace_settings',
                     'retention_policies', 'audit_logs')
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
ORDER BY 1, 2, 3;

SELECT grantee, table_name, column_name, privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'user_roles', 'marketplace_settings',
                     'retention_policies', 'audit_logs')
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
ORDER BY 1, 2, 3, 4;

SELECT api_role, pg_catalog.has_schema_privilege(api_role, 'private', 'USAGE')
                     AS private_schema_usage,
       pg_catalog.has_table_privilege(api_role, 'public.profiles', 'SELECT')
                     AS profile_select,
       pg_catalog.has_table_privilege(api_role, 'public.profiles', 'UPDATE')
                     AS whole_profile_update,
       pg_catalog.has_column_privilege(api_role, 'public.profiles', 'display_name', 'UPDATE')
                     AS display_name_update,
       pg_catalog.has_column_privilege(api_role, 'public.profiles', 'avatar_url', 'UPDATE')
                     AS avatar_url_update,
       pg_catalog.has_column_privilege(api_role, 'public.profiles', 'id', 'UPDATE')
                     AS identity_update
FROM (VALUES ('anon'::text), ('authenticated'::text)) r(api_role);

SELECT pg_catalog.to_regclass('supabase_migrations.schema_migrations')
       AS migration_ledger;
-- Only if the ledger exists AND this same role may read it, run this SELECT:
-- SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version;
-- Expected exactly: 202610200001 | identity. Do not read stored SQL or repair it.
ROLLBACK;
```

The ledger SELECT must be uncommented only after checking existence and permission in the same approved session; otherwise leave it UNKNOWN. Never create the missing ledger. Stop on a permission/identity/definition mismatch, unexpected object or SQL error; issue only ROLLBACK if necessary, then report the gap. No automatic retry or grant change. Catalog visibility and information_schema can be permission-filtered: empty output is not proof of absence. Definition fingerprints need comparison with reviewed definitions before claiming a match; they are not signatures. Effective-grant helpers inspect metadata without impersonating API roles. Additional constraint/index/FK and unexpected-trigger review remains necessary before the future cleanup packet; do not inspect application records here.

## 6. Risks and decision

| Severity | Finding / unresolved risk                                                                                           | Disposition                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| High     | No fresh authenticated target/configuration/catalog evidence                                                        | Readiness gate incomplete; no controlled real Auth testing                                |
| High     | Actual password policy, mail readiness, installed templates and callbacks unknown                                   | Keep live signup/reset gated; resolve nonsecret evidence before proposing changes         |
| High     | Signed-JWT/HTTP RLS, real signup trigger, session lifecycle and cleanup untested                                    | Metadata and mocks cannot certify these; separately approved traveler-only tests required |
| High     | New candidate is not deployed; canonical-domain source, key provenance, logging and recovery eligibility unresolved | No deployment or real token flow through an unverified application artifact               |
| Medium   | CAPTCHA/leaked-password protection historically disabled; limits/session settings unknown                           | Review actual abuse/session controls without silent toggles or paid-plan changes          |
| Medium   | Free-plan backup lacks restore-tested recovery; Auth logs/emails/JWTs may outlive cleanup                           | Retain encrypted evidence and review exact cleanup/recovery limitations before accounts   |

**Local candidate GO is unchanged. Hosted readiness is incomplete; controlled real Auth testing and deployment are NO-GO.** No new hosted security vulnerability or confirmed current mismatch was established by this access-blocked audit.

## 7. Next action and separate approvals

1. **Next action:** provide the section 5 nonsecret dashboard findings from the verified Ghumne project, or make an existing authenticated read-only session available for a resumed identity-first inspection. No passwords, keys or tokens should be sent. This is evidence collection, not permission to change anything.
2. Review findings and propose exact URL/template/server-gate corrections if needed. Each hosted configuration change needs separate explicit approval; none is authorized here.
3. Prepare/review a traveler-only execution packet with exact synthetic identifiers, request budgets, absence baselines, quiet window, stop conditions and refreshed cleanup dependencies. The existing five-actor/privileged-role harness is not authorized by this audit. Approve cleanup **scope before creation**, separately from eventual deletion.
4. Authorize each bounded real signup/email/confirmation/login/profile/recovery/logout/API probe stage separately. Expected-denial mutations are still writes requiring approval. No agency/admin provisioning, migration or service-role workaround.
5. Actual resolved-record cleanup needs separate deletion approval after independent read-only inventory. Staging/deployment/promotion has its own source/protection/logging/recovery gates and authorization; no circular assumption that hosted Auth is validated merely because a candidate deploys.

Local document validation passed: both changed documents pass scoped Prettier checking; the prepared packet's 13 statements and separate optional ledger SELECT parse with the existing PostgreSQL parser. Only transaction, SHOW and SELECT statement classes are present. This is syntax-only evidence, not a connection, permission, semantic or hosted result. No application rebuild or test rerun was needed for these documentation changes.

Only this report, the progress entry and uniquely scoped local evidence were authored. No Git index/commit/branch, frozen release, sealed input, existing artifact, database or hosted setting was changed.
