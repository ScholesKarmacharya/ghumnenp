-- Identity validation / migration002 preparation only, Ghumne enyfguwoqhcprqeuhain.
-- Metadata and bounded presence flags; no private record fields or function bodies.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only'),
    'api_schemas_session_setting',pg_catalog.current_setting('pgrst.db_schemas',true)),
  'identity_presence',pg_catalog.jsonb_build_object(
    'profiles_present',case when not pg_catalog.row_security_active('public.profiles'::regclass)
      then exists(select 1 from public.profiles limit 1) else null end,
    'role_rows_present',case when not pg_catalog.row_security_active('public.user_roles'::regclass)
      then exists(select 1 from public.user_roles limit 1) else null end,
    'audit_rows_present',case when not pg_catalog.row_security_active('public.audit_logs'::regclass)
      then exists(select 1 from public.audit_logs limit 1) else null end,
    'audit_nonnull_agency_id_present',case when not pg_catalog.row_security_active('public.audit_logs'::regclass)
      then exists(select 1 from public.audit_logs where agency_id is not null limit 1) else null end),
  'extensions_schema',coalesce((select pg_catalog.jsonb_build_object(
    'owner',pg_catalog.pg_get_userbyid(n.nspowner),
    'operator_usage',pg_catalog.has_schema_privilege(current_user,n.oid,'USAGE'),
    'operator_create',pg_catalog.has_schema_privilege(current_user,n.oid,'CREATE'))
    from pg_catalog.pg_namespace n where n.nspname='extensions'),'null'::jsonb),
  'can_create_database_objects',pg_catalog.has_database_privilege(current_user,pg_catalog.current_database(),'CREATE'),
  'btree_gist_installed',coalesce((select pg_catalog.jsonb_build_object(
    'version',e.extversion,'schema',n.nspname,'owner',pg_catalog.pg_get_userbyid(e.extowner))
    from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace
    where e.extname='btree_gist'),'null'::jsonb),
  'btree_gist_available',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'version',v.version,'installed',v.installed,'superuser',v.superuser,
    'trusted',v.trusted,'relocatable',v.relocatable,'required_schema',v.schema,'requires',v.requires)
    order by v.version) from pg_catalog.pg_available_extension_versions v where v.name='btree_gist'),'[]'::jsonb),
  'new_relation_conflicts',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'kind',c.relkind) order by c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname in
      ('agencies','agency_memberships','agency_verifications','agency_approval_records',
       'subscription_plans','subscription_plan_versions','agency_subscriptions','subscription_change_requests',
       'agency_one_owner_idx','agency_member_lookup_idx','agency_verification_tenant_idx',
       'agency_approval_tenant_idx','agency_subscription_lookup_idx','agency_subscription_plan_idx',
       'subscription_request_tenant_idx')),'[]'::jsonb),
  'new_function_conflicts',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',p.proname,'arguments',pg_catalog.pg_get_function_identity_arguments(p.oid)) order by p.proname,p.oid)
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
    where n.nspname='private' and p.proname in ('is_agency_member','require_agency','immutable_record')),'[]'::jsonb),
  'audit_append_only_trigger_present',exists(select 1 from pg_catalog.pg_trigger t
    where t.tgrelid=pg_catalog.to_regclass('public.audit_logs') and not t.tgisinternal and t.tgname='audit_record_immutable'),
  'api_schema_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'schema',n.nspname,'usage',pg_catalog.has_schema_privilege(r.oid,n.oid,'USAGE'),
    'create',pg_catalog.has_schema_privilege(r.oid,n.oid,'CREATE')) order by r.rolname,n.nspname)
    from pg_catalog.pg_roles r cross join pg_catalog.pg_namespace n
    where r.rolname in ('anon','authenticated','service_role')
      and n.nspname in ('public','private','extensions','supabase_migrations')),'[]'::jsonb),
  'default_privileges',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'creator_role',pg_catalog.pg_get_userbyid(d.defaclrole),'schema',coalesce(n.nspname,'<global>'),
    'object_type',d.defaclobjtype,'grants',d.defaclacl) order by d.defaclrole,d.defaclnamespace,d.defaclobjtype)
    from pg_catalog.pg_default_acl d left join pg_catalog.pg_namespace n on n.oid=d.defaclnamespace
    where d.defaclnamespace=0 or n.nspname in ('public','private','extensions','supabase_migrations')),'[]'::jsonb),
  'shadow_function_candidates',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'name',p.proname,'arguments',pg_catalog.pg_get_function_identity_arguments(p.oid),
    'owner',pg_catalog.pg_get_userbyid(p.proowner),'extension_owned',exists(select 1 from pg_catalog.pg_depend d
      where d.classid='pg_catalog.pg_proc'::regclass and d.objid=p.oid and d.deptype='e'))
    order by n.nspname,p.proname,p.oid) from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','extensions')
      and p.proname in ('gen_random_uuid','now','btrim','char_length','isfinite','tstzrange')),'[]'::jsonb),
  'limits','Presence flags are not complete emptiness/disposable or importance proof. NULL is unknown. Default grants are creator-specific and not runtime RLS validation. API exposure/Auth mail/provider settings need separate nonsecret review. No fixtures, extension setup or migration executed.'
) as identity_002_precheck;
rollback;
