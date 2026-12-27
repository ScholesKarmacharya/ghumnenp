import {
  ACTORS,
  ensure,
  validateManifest,
  type Manifest,
  type SqlStage,
} from "./auth-api-contract.ts";

type Baseline = Record<string, unknown>;
const literal = (value: unknown) =>
  `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
const text = (value: string) => `'${value.replaceAll("'", "''")}'`;

// Every value here is catalog metadata or a hash; no record bodies or credentials.
export const CATALOG = `(select pg_catalog.jsonb_build_object(
 'tables',coalesce((select jsonb_agg(jsonb_build_object('kind',c.relkind,'name',c.relname,'owner',pg_get_userbyid(c.relowner),'grants',c.relacl,'rls_forced',c.relforcerowsecurity,'rls_enabled',c.relrowsecurity) order by c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p','v','m','f','S')),'[]'::jsonb),
 'privateSchema',(select jsonb_build_object('owner',pg_get_userbyid(n.nspowner),'grants',n.nspacl) from pg_namespace n where n.nspname='private'),
 'privateRelationCount',(select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='private'),
 'publicFunctionCount',(select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'),
 'functions',coalesce((select jsonb_agg(jsonb_build_object('name',p.proname,'owner',pg_get_userbyid(p.proowner),'grants',p.proacl,'language',l.lanname,'arguments',pg_get_function_identity_arguments(p.oid),'search_path',(select o.option_value from pg_options_to_table(p.proconfig) o where o.option_name='search_path'),'security_definer',p.prosecdef,'body_sha256',encode(sha256(convert_to(p.prosrc,'UTF8')),'hex')) order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang where n.nspname='private'),'[]'::jsonb),
 'authUid',(select jsonb_build_object('owner',pg_get_userbyid(p.proowner),'language',l.lanname,'security_definer',p.prosecdef,'body_sha256',encode(sha256(convert_to(p.prosrc,'UTF8')),'hex')) from pg_proc p join pg_language l on l.oid=p.prolang where p.oid=to_regprocedure('auth.uid()')),
 'columnAccess',coalesce((select jsonb_agg(jsonb_build_object('rolname',r.rolname,'relname',c.relname,'attname',a.attname,'can_insert',has_column_privilege(r.oid,c.oid,a.attnum,'INSERT'),'can_update',has_column_privilege(r.oid,c.oid,a.attnum,'UPDATE')) order by r.rolname,c.relname,a.attname) from pg_roles r cross join pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped where r.rolname in ('anon','authenticated','service_role') and n.nspname='public' and c.relkind in ('r','p')),'[]'::jsonb),
 'policies',coalesce((select jsonb_agg(regexp_replace(schemaname||'|'||tablename||'|'||policyname||'|'||roles::text||'|'||cmd||'|'||coalesce(qual,'')||'|'||coalesce(with_check,''),'[[:space:]]+',' ','g') order by tablename,policyname) from pg_policies where schemaname='public'),'[]'::jsonb),
 'constraints',coalesce((select jsonb_agg(regexp_replace(n.nspname||'|'||r.relname||'|'||c.conname||'|'||pg_get_constraintdef(c.oid),'[[:space:]]+',' ','g') order by r.relname,c.conname) from pg_constraint c join pg_class r on r.oid=c.conrelid join pg_namespace n on n.oid=r.relnamespace where n.nspname='public'),'[]'::jsonb),
 'foreignKeys',coalesce((select jsonb_agg(jsonb_build_object('name',c.conname,'source_schema',ns.nspname,'source_table',s.relname,'target_schema',nt.nspname,'target_table',t.relname,'definition',pg_get_constraintdef(c.oid),'validated',c.convalidated) order by ns.nspname,s.relname,c.conname) from pg_constraint c join pg_class s on s.oid=c.conrelid join pg_namespace ns on ns.oid=s.relnamespace join pg_class t on t.oid=c.confrelid join pg_namespace nt on nt.oid=t.relnamespace where c.contype='f'),'[]'::jsonb),
 'triggers',coalesce((select jsonb_agg(jsonb_build_object('name',t.tgname,'type',t.tgtype,'table',c.relname,'schema',n.nspname,'enabled',t.tgenabled,'body_sha256',encode(sha256(convert_to(p.prosrc,'UTF8')),'hex'),'function_name',p.proname,'function_owner',pg_get_userbyid(p.proowner),'function_schema',fn.nspname,'security_definer',p.prosecdef) order by n.nspname,c.relname,t.tgname) from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace join pg_proc p on p.oid=t.tgfoid join pg_namespace fn on fn.oid=p.pronamespace where not t.tgisinternal and n.nspname in ('auth','public','private')),'[]'::jsonb),
 'defaults',coalesce((select jsonb_agg(jsonb_build_object('schema',n.nspname,'table',c.relname,'column',a.attname,'identity',a.attidentity,'generated',a.attgenerated,'expression_sha256',case when d.oid is not null then encode(sha256(convert_to(pg_get_expr(d.adbin,d.adrelid),'UTF8')),'hex') else null end) order by n.nspname,c.relname,a.attname) from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum where (n.nspname in ('public','private') or (n.nspname='auth' and c.relname='users')) and (d.oid is not null or a.attidentity<>'' or a.attgenerated<>'')),'[]'::jsonb),
 'configuration',jsonb_build_object('settings_sha256',(select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.singleton),'[]'::jsonb)::text,'UTF8')),'hex') from public.marketplace_settings t),'retention_sha256',(select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.data_category),'[]'::jsonb)::text,'UTF8')),'hex') from public.retention_policies t))
))`;

export function expectedCatalog(baseline: Baseline) {
  ensure(
    Array.isArray(baseline.foreignKeys) && baseline.foreignKeys.length === 33,
    "reviewed_fk_inventory_invalid",
  );
  return Object.fromEntries([
    ...[
      "tables",
      "functions",
      "policies",
      "constraints",
      "foreignKeys",
      "triggers",
      "configuration",
      "privateSchema",
      "columnAccess",
      "authUid",
      "defaults",
    ].map((k) => [k, baseline[k]]),
    ["privateRelationCount", 0],
    ["publicFunctionCount", 0],
  ]);
}
export const SNAPSHOT_PHASES = [
  "current",
  "after-provision",
  "after-revoke",
  "after-remove",
  "after-auth-delete",
] as const;
export type SnapshotPhase = (typeof SNAPSHOT_PHASES)[number];

function context(m: Manifest) {
  const owned = ACTORS.flatMap((actor) => {
    const p = m.actors[actor];
    return p.id
      ? [
          {
            label: actor,
            id: p.id,
            email_sha256: p.emailSha256,
            created_at: p.createdAt,
            profile_created_at: p.profileCreatedAt,
          },
        ]
      : [];
  });
  return {
    run: text(m.runId),
    owned: literal(owned),
    ids: `array[${owned.map((p) => `${text(p.id)}::uuid`).join(",")}]::uuid[]`,
    sessions: `array[${m.sessionIds.map((id) => `${text(id)}::uuid`).join(",")}]::uuid[]`,
    audit: `${text(m.auditId)}::uuid`,
  };
}
function ledger(baseline: Baseline) {
  return `(select count(*)=1 and bool_and(version='202610200001' and name='identity' and cardinality(statements)=1 and encode(sha256(convert_to(statements[1],'UTF8')),'hex')=${text(String(baseline.migrationSha256))}) from supabase_migrations.schema_migrations)`;
}

export function renderSql(
  stage: SqlStage,
  m: Manifest,
  baseline: Baseline,
  nonce: string,
  phase: SnapshotPhase = "current",
) {
  validateManifest(m);
  ensure(/^[a-f0-9]{32}$/.test(nonce), "sql_approval_nonce_invalid");
  ensure(SNAPSHOT_PHASES.includes(phase), "snapshot_phase_invalid");
  const c = context(m),
    expected = literal(expectedCatalog(baseline));
  const adminId = m.actors.A.id ? `${text(m.actors.A.id)}::uuid` : "null::uuid";
  const shared = `with owned as (select * from jsonb_to_recordset(${c.owned}) as x(label text,id uuid,email_sha256 text,created_at timestamptz,profile_created_at timestamptz))`;
  const ownership = `not exists(select 1 from auth.users u left join owned o on o.id=u.id where o.id is null or encode(sha256(convert_to(lower(u.email),'UTF8')),'hex') is distinct from o.email_sha256 or u.created_at is distinct from o.created_at or u.raw_user_meta_data->>'test_run' is distinct from ${c.run} or u.raw_user_meta_data->>'fixture_label' is distinct from o.label)`;
  const refs = `not exists(select 1 from public.profiles p where not(p.id=any(${c.ids}))) and not exists(select 1 from public.user_roles r where not(r.user_id=any(${c.ids})) or (r.granted_by is not null and not(r.granted_by=any(${c.ids})))) and not exists(select 1 from public.audit_logs a where a.id<>${c.audit} or a.actor_id is distinct from ${adminId} or a.reason is distinct from ${c.run} or a.metadata->>'test_run' is distinct from ${c.run})`;
  const features = `not exists(select 1 from auth.scim_users where user_id=any(${c.ids})) and not exists(select 1 from auth.mfa_factors where user_id=any(${c.ids})) and not exists(select 1 from auth.mfa_recovery_code_sets where user_id=any(${c.ids})) and not exists(select 1 from auth.oauth_authorizations where user_id=any(${c.ids})) and not exists(select 1 from auth.oauth_consents where user_id=any(${c.ids})) and not exists(select 1 from auth.sessions where user_id=any(${c.ids}) and oauth_client_id is not null) and not exists(select 1 from auth.identities where user_id=any(${c.ids}) and provider<>'email') and not exists(select 1 from auth.webauthn_credentials where user_id=any(${c.ids})) and not exists(select 1 from auth.webauthn_challenges where user_id=any(${c.ids}))`;
  const storage = `not exists(select 1 from storage.objects) and not exists(select 1 from storage.buckets)`;
  const outsideAuth = `exists(select 1 from auth.identities where not(user_id=any(${c.ids}))) or exists(select 1 from auth.sessions where not(user_id=any(${c.ids}))) or exists(select 1 from auth.refresh_tokens where user_id is null or not(user_id=any(${c.ids}::text[]))) or exists(select 1 from auth.one_time_tokens where not(user_id=any(${c.ids}))) or exists(select 1 from auth.flow_state where user_id is null or not(user_id=any(${c.ids})))`;
  const sqlContext = `current_database()='postgres' and current_user='postgres' and session_user='postgres' and current_setting('server_version_num')::int between 170000 and 179999 and not exists(select 1 from pg_roles where rolname in ('anon','authenticated') and (rolsuper or rolbypassrls))`;
  const users = `coalesce((select jsonb_agg(jsonb_build_object('label',o.label,'id',u.id,'createdAt',u.created_at,'emailSha256',o.email_sha256,'confirmed',u.email_confirmed_at is not null,'profileCreatedAt',p.created_at,'profileAllowed',p.id is null or ((p.display_name='' or p.display_name='GHUMNE TEST '||${c.run}||' '||o.label) and (p.avatar_url is null or p.avatar_url='https://example.invalid/'||${c.run}||'/'||o.label||'.png'))) order by o.label) from owned o join auth.users u on u.id=o.id left join public.profiles p on p.id=u.id),'[]'::jsonb)`;
  const roles = `coalesce((select jsonb_agg(jsonb_build_object('user_id',r.user_id,'role',r.role,'granted_by',r.granted_by) order by r.user_id,r.role) from public.user_roles r where r.user_id=any(${c.ids})),'[]'::jsonb)`;
  const audit = `coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'actor_id',a.actor_id,'target_id',a.target_id,'target_table',a.target_table,'action',a.action,'agency_id',a.agency_id,'reason',a.reason,'metadata',a.metadata) order by a.id) from public.audit_logs a where a.id=${c.audit} and a.actor_id=${adminId} and a.reason=${c.run} and a.metadata->>'test_run'=${c.run}),'[]'::jsonb)`;
  const footprint = `jsonb_build_object('identities',(select count(*) from auth.identities where user_id=any(${c.ids})),'sessions',(select count(*) from auth.sessions where user_id=any(${c.ids})),'refreshTokens',(select count(*) from auth.refresh_tokens where user_id=any(${c.ids}::text[]) or session_id=any(${c.sessions})),'sessionlessRefresh',(select count(*) from auth.refresh_tokens where user_id=any(${c.ids}::text[]) and session_id is null),'oneTimeTokens',(select count(*) from auth.one_time_tokens where user_id=any(${c.ids})),'flowStates',(select count(*) from auth.flow_state where user_id=any(${c.ids}) or linking_target_id=any(${c.ids})))`;
  if (stage === "snapshot")
    return `-- Ghumne only; independent READ ONLY snapshot. No Auth records/secrets returned outside exact manifest IDs.\nbegin read only;\nset local search_path=pg_catalog;\nset local lock_timeout='3s';\nset local statement_timeout='15s';\n${shared}\nselect jsonb_build_object('runId',${c.run},'phase',${text(phase)},'capturedAt',clock_timestamp(),'contextOk',${sqlContext},'readOnly',current_setting('transaction_read_only')='on','catalogMatches',${CATALOG}=${expected},'ledgerMatches',${ledger(baseline)},'ownershipOk',${ownership},'referencesOk',${refs},'featuresOk',${features},'storageEmpty',${storage},'outsideAuthRecords',(${outsideAuth}),'users',${users},'roles',${roles},'audit',${audit},'footprint',${footprint}) as auth_api_snapshot;\nrollback;\n`;
  const ownedActors = ACTORS.filter((a) => m.actors[a].id);
  const count = ownedActors.length;
  ensure(
    count > 0 && (stage === "cleanup-application" || count === 5),
    "verified_accounts_required_for_sql_write",
  );
  const ids = c.ids,
    a = m.actors.A.id!,
    t1 = m.actors.T1.id!;
  const expectedAudit = literal([
    {
      id: m.auditId,
      actor_id: a,
      target_id: t1,
      target_table: "profiles",
      action: "ghumne_auth_api_validation",
      agency_id: null,
      reason: m.runId,
      metadata: { test_run: m.runId },
    },
  ]);
  const roleRows = (provisioned: boolean) =>
    literal(
      ownedActors
        .flatMap((actor) => [
          { user_id: m.actors[actor].id, role: "traveler", granted_by: null },
          ...(provisioned && actor.startsWith("G")
            ? [
                {
                  user_id: m.actors[actor].id,
                  role: "agency",
                  granted_by: null,
                },
              ]
            : provisioned && actor === "A"
              ? [{ user_id: a, role: "admin", granted_by: null }]
              : []),
        ])
        .sort(
          (x, y) =>
            x.user_id!.localeCompare(y.user_id!) ||
            x.role.localeCompare(y.role),
        ),
    );
  const preAudit =
    stage === "provision-roles" || !m.sqlState.provisioned
      ? "'[]'::jsonb"
      : expectedAudit;
  const preRoles = roleRows(stage === "cleanup-roles");
  let dml: string;
  if (stage === "provision-roles")
    dml = `insert into public.user_roles(user_id,role,granted_by) values (${text(m.actors.G1.id!)}::uuid,'agency',null),(${text(m.actors.G2.id!)}::uuid,'agency',null),(${text(a)}::uuid,'admin',null); get diagnostics n=row_count; if n<>3 then raise exception 'STOP: role insert count'; end if;
 insert into public.audit_logs(id,actor_id,action,target_table,target_id,reason,metadata) values(${c.audit},${text(a)}::uuid,'ghumne_auth_api_validation','profiles',${text(t1)}::uuid,${c.run},jsonb_build_object('test_run',${c.run})); get diagnostics n=row_count; if n<>1 then raise exception 'STOP: audit insert count'; end if;`;
  else if (stage === "cleanup-roles")
    dml = `delete from public.user_roles where granted_by is null and ((user_id in (${text(m.actors.G1.id!)}::uuid,${text(m.actors.G2.id!)}::uuid) and role='agency') or (user_id=${text(a)}::uuid and role='admin')); get diagnostics n=row_count; if n<>3 then raise exception 'STOP: role delete count'; end if;`;
  else
    dml = `${m.sqlState.provisioned ? `delete from public.audit_logs where id=${c.audit} and actor_id=${text(a)}::uuid and target_id=${text(t1)}::uuid and target_table='profiles' and agency_id is null and metadata=jsonb_build_object('test_run',${c.run}) and reason=${c.run}; get diagnostics n=row_count; if n<>1 then raise exception 'STOP: audit delete count'; end if;` : "-- No audit fixture was provisioned: no audit DELETE."}
 delete from public.user_roles where user_id=any(${ids}) and role='traveler' and granted_by is null; get diagnostics n=row_count; if n<>${count} then raise exception 'STOP: traveler delete count'; end if;
 delete from public.profiles where id=any(${ids}); get diagnostics n=row_count; if n<>${count} then raise exception 'STOP: profile delete count'; end if;`;
  return `-- COMMITTED SYNTHETIC FIXTURE STAGE: ${stage}. Separate exact-file approval required. Never migration/ledger SQL.\nbegin;\nset local search_path=pg_catalog;\nset local lock_timeout='5s';\nset local statement_timeout='60s';\nset local idle_in_transaction_session_timeout='60s';\nset local transaction_timeout='90s';\ndo $guard$\ndeclare n bigint; ok boolean;\nbegin
 if current_setting('ghumne.auth_api_approval',true) is distinct from ${text(m.runId + ":" + stage + ":" + nonce)} then raise exception 'STOP: session stage opt-in missing'; end if;
 if not (${sqlContext}) or ${CATALOG} is distinct from ${expected} or not coalesce(${ledger(baseline)},false) then raise exception 'STOP: target/catalog/history drift'; end if;
 if exists(select 1 from pg_stat_activity where datname=current_database() and pid<>pg_backend_pid() and backend_type='client backend' and (state is null or state='active' or xact_start is not null)) then raise exception 'STOP: other client activity'; end if;
 ${shared} select (${ownership}) and (${refs}) and (${features}) and (${storage}) and not (${outsideAuth}) and (select count(*)=${count}${stage === "provision-roles" ? " and bool_and(email_confirmed_at is not null)" : ""} from auth.users) into ok;
 if ok is distinct from true then raise exception 'STOP: ownership/reference/features guard'; end if;
 ${shared} select not exists(select 1 from owned o join public.profiles p on p.id=o.id where p.created_at is distinct from o.profile_created_at) into ok;
 if ok is distinct from true then raise exception 'STOP: immutable profile timestamp'; end if;
 if (select count(*) from public.profiles)<>${count} or ${roles} is distinct from ${preRoles} or ${audit} is distinct from ${preAudit} then raise exception 'STOP: unexpected fixture state'; end if;
 if exists(select 1 from auth.flow_state where user_id=any(${ids}) or linking_target_id=any(${ids})) or exists(select 1 from auth.refresh_tokens where user_id=any(${ids}::text[]) and session_id is null) then raise exception 'STOP: managed orphan cleanup unresolved'; end if;
 -- Row locks cover only these already verified synthetic parents. No table/advisory locks.
 perform 1 from auth.users where id=any(${ids}) for update;
 perform 1 from public.profiles where id=any(${ids}) for update;
 ${dml}
end;\n$guard$;\ncommit;\n`;
}
