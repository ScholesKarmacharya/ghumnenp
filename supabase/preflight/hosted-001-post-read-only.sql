-- POST-001 ONLY, after approved application in enyfguwoqhcprqeuhain.
-- Run the ENTIRE file in that project's SQL Editor as the trusted operator.
-- One JSON result. Catalog metadata and two operational configuration tables only.
-- No Auth/Storage/profile/role/audit records, function bodies or trigger arguments.
-- Configuration reads return NULL when RLS applies; never disable RLS to run this.
-- Metadata checks do not execute RLS assertions or prove API isolation.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with identity_tables as (
  select c.oid,c.relname,c.relkind,c.relowner,c.relrowsecurity,c.relforcerowsecurity,c.relacl
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname in
    ('profiles','user_roles','marketplace_settings','retention_policies','audit_logs')
), api_roles as (
  select oid,rolname,rolsuper,rolbypassrls from pg_catalog.pg_roles
  where rolname in ('anon','authenticated','service_role')
), private_functions as (
  select p.oid,p.proname,p.proowner,p.prosecdef,p.proconfig,p.proacl,l.lanname
  from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
  join pg_catalog.pg_language l on l.oid=p.prolang where n.nspname='private'
), table_access as (
  select r.rolname,t.relname,
    pg_catalog.has_table_privilege(r.oid,t.oid,'SELECT') as can_select,
    pg_catalog.has_table_privilege(r.oid,t.oid,'INSERT') as can_insert,
    pg_catalog.has_table_privilege(r.oid,t.oid,'UPDATE') as can_update_whole_table,
    pg_catalog.has_table_privilege(r.oid,t.oid,'DELETE') as can_delete,
    pg_catalog.has_table_privilege(r.oid,t.oid,'TRUNCATE') as can_truncate,
    pg_catalog.has_table_privilege(r.oid,t.oid,'REFERENCES') as can_reference,
    pg_catalog.has_table_privilege(r.oid,t.oid,'TRIGGER') as can_attach_trigger,
    pg_catalog.has_table_privilege(r.oid,t.oid,'MAINTAIN') as can_maintain
  from api_roles r cross join identity_tables t
), column_access as (
  select r.rolname,t.relname,a.attname,
    pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'UPDATE') as can_update,
    pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'INSERT') as can_insert
  from api_roles r cross join identity_tables t
  join pg_catalog.pg_attribute a on a.attrelid=t.oid and a.attnum>0 and not a.attisdropped
), function_access as (
  select r.rolname,f.proname,pg_catalog.pg_get_function_identity_arguments(f.oid) as arguments,
    pg_catalog.has_function_privilege(r.oid,f.oid,'EXECUTE') as can_execute
  from api_roles r cross join private_functions f
), row_triggers as (
  select n.nspname as schema_name,c.relname,t.tgname,t.tgenabled,t.tgtype,
    fn.nspname as function_schema,p.proname as function_name
  from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid=t.tgrelid
  join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  join pg_catalog.pg_proc p on p.oid=t.tgfoid
  join pg_catalog.pg_namespace fn on fn.oid=p.pronamespace
  where not t.tgisinternal and ((n.nspname='public' and c.relname in
    ('profiles','user_roles','marketplace_settings','retention_policies','audit_logs'))
    or (n.nspname='auth' and c.relname='users'))
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'expected_project_reference','enyfguwoqhcprqeuhain',
    'reference_is_operator_label_not_database_identity',true,
    'session_user',session_user,'current_user',current_user,
    'postgres_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only'),
    'migration_history_exists',pg_catalog.to_regclass('supabase_migrations.schema_migrations') is not null,
    'hosted_api_exposure_requires_dashboard_check',true),
  'private_schema',coalesce((select pg_catalog.jsonb_build_object(
    'owner',pg_catalog.pg_get_userbyid(n.nspowner),'grants',n.nspacl)
    from pg_catalog.pg_namespace n where n.nspname='private'),'null'::jsonb),
  'schema_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'usage',pg_catalog.has_schema_privilege(r.oid,n.oid,'USAGE'),
    'create',pg_catalog.has_schema_privilege(r.oid,n.oid,'CREATE')) order by r.rolname)
    from api_roles r cross join pg_catalog.pg_namespace n where n.nspname='private'),'[]'::jsonb),
  'api_roles',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(r) order by r.rolname)
    from api_roles r),'[]'::jsonb),
  'tables',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',t.relname,'kind',t.relkind,'owner',pg_catalog.pg_get_userbyid(t.relowner),
    'rls_enabled',t.relrowsecurity,'rls_forced',t.relforcerowsecurity,'grants',t.relacl)
    order by t.relname) from identity_tables t),'[]'::jsonb),
  'table_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(a)
    order by a.rolname,a.relname) from table_access a),'[]'::jsonb),
  'column_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(a)
    order by a.rolname,a.relname,a.attname) from column_access a),'[]'::jsonb),
  'constraints',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'table',t.relname,'name',c.conname,'type',c.contype,'validated',c.convalidated,
    'reference_table',rc.relname,'reference_schema',rn.nspname,'delete_action',c.confdeltype)
    order by t.relname,c.conname)
    from pg_catalog.pg_constraint c join identity_tables t on t.oid=c.conrelid
    left join pg_catalog.pg_class rc on rc.oid=c.confrelid
    left join pg_catalog.pg_namespace rn on rn.oid=rc.relnamespace),'[]'::jsonb),
  'indexes',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'table',t.relname,'name',c.relname,'primary',i.indisprimary,
    'valid',i.indisvalid,'ready',i.indisready) order by t.relname,c.relname)
    from pg_catalog.pg_index i join identity_tables t on t.oid=i.indrelid
    join pg_catalog.pg_class c on c.oid=i.indexrelid),'[]'::jsonb),
  'functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',f.proname,'arguments',pg_catalog.pg_get_function_identity_arguments(f.oid),
    'owner',pg_catalog.pg_get_userbyid(f.proowner),'security_definer',f.prosecdef,
    'language',f.lanname,'grants',f.proacl,
    'search_path',(select o.option_value from pg_catalog.pg_options_to_table(f.proconfig) o
      where o.option_name='search_path')) order by f.proname,f.oid)
    from private_functions f),'[]'::jsonb),
  'function_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(a)
    order by a.rolname,a.proname,a.arguments) from function_access a),'[]'::jsonb),
  'row_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t)
    order by t.schema_name,t.relname,t.tgname) from row_triggers t),'[]'::jsonb),
  'policies',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'table',p.tablename,'name',p.policyname,'permissive',p.permissive,'roles',p.roles,'command',p.cmd)
    order by p.tablename,p.policyname) from pg_catalog.pg_policies p
    where p.schemaname='public' and p.tablename in
      ('profiles','user_roles','marketplace_settings','retention_policies','audit_logs')),'[]'::jsonb),
  'settings',pg_catalog.jsonb_build_object(
    'rls_applies_to_session',pg_catalog.row_security_active('public.marketplace_settings'::regclass),
    'row_count',case when not pg_catalog.row_security_active('public.marketplace_settings'::regclass)
      then (select pg_catalog.count(*) from public.marketplace_settings) else null end,
    'expected_row_count',case when not pg_catalog.row_security_active('public.marketplace_settings'::regclass)
      then (select pg_catalog.count(*) from public.marketplace_settings
        where singleton and package_reconfirmation_days=30 and not inquiries_enabled) else null end),
  'retention',pg_catalog.jsonb_build_object(
    'rls_applies_to_session',pg_catalog.row_security_active('public.retention_policies'::regclass),
    'row_count',case when not pg_catalog.row_security_active('public.retention_policies'::regclass)
      then (select pg_catalog.count(*) from public.retention_policies) else null end,
    'unconfigured_disabled_count',case when not pg_catalog.row_security_active('public.retention_policies'::regclass)
      then (select pg_catalog.count(*) from public.retention_policies
        where retain_days is null and not purge_enabled and policy_note='') else null end,
    'categories',case when not pg_catalog.row_security_active('public.retention_policies'::regclass)
      then (select pg_catalog.jsonb_agg(data_category order by data_category) from public.retention_policies) else null end),
  'event_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',e.evtname,'event',e.evtevent,'owner',pg_catalog.pg_get_userbyid(e.evtowner),
    'enabled',e.evtenabled,'command_tags',e.evttags,'function_schema',n.nspname,'function_name',p.proname)
    order by e.evtname) from pg_catalog.pg_event_trigger e
    join pg_catalog.pg_proc p on p.oid=e.evtfoid join pg_catalog.pg_namespace n on n.oid=p.pronamespace),'[]'::jsonb),
  'extensions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',e.extname,'version',e.extversion,'schema',n.nspname) order by e.extname)
    from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace),'[]'::jsonb),
  'limits','Post-001 metadata/configuration review only; no runtime security assertions, signup or private-record probes executed.'
) as migration_001_review;
rollback;
