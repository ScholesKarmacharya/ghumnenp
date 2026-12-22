-- Run the ENTIRE file in project enyfguwoqhcprqeuhain's SQL Editor only.
-- One SELECT result: one row / one JSON cell named preflight_summary.
-- Catalog metadata only. No application/Auth/Storage records or SQL bodies read.
-- The expected reference below is a label, NOT independent project identity proof.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with application_relations as (
  select n.nspname as schema_name,c.relname as relation_name,c.relkind as kind,
    pg_catalog.pg_get_userbyid(c.relowner) as owner,
    c.relrowsecurity as rls_enabled,c.relforcerowsecurity as rls_forced,
    c.reltuples as estimated_rows,c.relacl as grants
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','private') and c.relkind in ('r','p','v','m','f','S')
), required_relations(schema_name,relation_name) as (
  values ('auth','users'),('storage','objects'),('storage','buckets')
), auth_storage as (
  select r.schema_name,r.relation_name,c.oid is not null as exists,
    c.relkind as kind,pg_catalog.pg_get_userbyid(c.relowner) as owner,
    c.relrowsecurity as rls_enabled,c.relforcerowsecurity as rls_forced,
    case when c.oid is not null then pg_catalog.has_schema_privilege(current_user,n.oid,'USAGE') else false end as session_schema_usage,
    case when c.oid is not null then pg_catalog.has_table_privilege(current_user,c.oid,'SELECT') else false end as session_select,
    case when c.relkind in ('r','p') then pg_catalog.row_security_active(c.oid) else null end as rls_applies_to_session,
    exists(select 1 from pg_catalog.pg_inherits i where i.inhparent=c.oid) as has_inheritance_children
  from required_relations r left join pg_catalog.pg_namespace n on n.nspname=r.schema_name
  left join pg_catalog.pg_class c on c.relnamespace=n.oid and c.relname=r.relation_name
), extension_inventory as (
  select e.extname as name,e.extversion as version,n.nspname as schema_name
  from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace
), application_functions as (
  select n.nspname as schema_name,p.proname as function_name,
    pg_catalog.pg_get_function_identity_arguments(p.oid) as arguments,
    pg_catalog.pg_get_userbyid(p.proowner) as owner,p.prosecdef as security_definer,
    (select o.option_value from pg_catalog.pg_options_to_table(p.proconfig) o
      where o.option_name='search_path') as search_path,p.proacl as grants,
    exists(select 1 from pg_catalog.pg_depend d where d.classid='pg_catalog.pg_proc'::regclass
      and d.objid=p.oid and d.deptype='e') as extension_owned
  from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
  where n.nspname in ('public','private')
), relevant_triggers as (
  select n.nspname as schema_name,c.relname as relation_name,t.tgname as trigger_name,
    t.tgenabled as enabled,fn.nspname as function_schema,p.proname as function_name,
    pg_catalog.pg_get_userbyid(p.proowner) as function_owner
  from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid=t.tgrelid
  join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  join pg_catalog.pg_proc p on p.oid=t.tgfoid
  join pg_catalog.pg_namespace fn on fn.oid=p.pronamespace
  where not t.tgisinternal and (n.nspname in ('public','private') or (n.nspname='auth' and c.relname='users'))
), event_triggers as (
  select e.evtname as trigger_name,e.evtevent as event,e.evtenabled as enabled,e.evttags as command_tags,
    pg_catalog.pg_get_userbyid(e.evtowner) as owner,
    n.nspname as function_schema,p.proname as function_name
  from pg_catalog.pg_event_trigger e join pg_catalog.pg_proc p on p.oid=e.evtfoid
  join pg_catalog.pg_namespace n on n.oid=p.pronamespace
), rls_policies as (
  -- Policy metadata only: omit expressions, which can contain private literals.
  select schemaname as schema_name,tablename as relation_name,policyname,
    permissive,roles,cmd
  from pg_catalog.pg_policies
  where schemaname in ('public','private')
    or (schemaname='auth' and tablename='users')
    or (schemaname='storage' and tablename in ('objects','buckets'))
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'expected_project_reference','enyfguwoqhcprqeuhain',
    'verify_project_reference_in_dashboard',true,
    'database_name',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'postgres_version',pg_catalog.current_setting('server_version'),
    'postgres_17_or_later',pg_catalog.current_setting('server_version_num')::integer>=170000,
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only'),
    'can_create_public_objects',case when exists(select 1 from pg_catalog.pg_namespace where nspname='public')
      then pg_catalog.has_schema_privilege(current_user,'public','CREATE') else false end,
    'can_create_schema',pg_catalog.has_database_privilege(current_user,pg_catalog.current_database(),'CREATE'),
    'can_reference_auth_users',case when pg_catalog.to_regclass('auth.users') is not null
      then pg_catalog.has_table_privilege(current_user,'auth.users','REFERENCES') else false end,
    'can_attach_auth_users_trigger',case when pg_catalog.to_regclass('auth.users') is not null
      then pg_catalog.has_table_privilege(current_user,'auth.users','TRIGGER') else false end,
    'can_execute_auth_uid',case when pg_catalog.to_regprocedure('auth.uid()') is not null
      then pg_catalog.has_function_privilege(current_user,'auth.uid()','EXECUTE') else false end,
    'sql_language_usage',pg_catalog.has_language_privilege(current_user,'sql','USAGE'),
    'plpgsql_language_usage',pg_catalog.has_language_privilege(current_user,'plpgsql','USAGE'),
    'core_uuid_available',pg_catalog.to_regprocedure('pg_catalog.gen_random_uuid()') is not null,
    'session_api_schema_setting',pg_catalog.current_setting('pgrst.db_schemas',true),
    'private_api_exposure_requires_dashboard_check',true),
  'migration_history_exists',pg_catalog.to_regclass('supabase_migrations.schema_migrations') is not null,
  'schemas',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',nspname,'owner',pg_catalog.pg_get_userbyid(nspowner)) order by nspname)
    from pg_catalog.pg_namespace where nspname not like 'pg_%' and nspname<>'information_schema'),'[]'::jsonb),
  'application_relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(r)
    order by r.schema_name,r.relation_name) from application_relations r),'[]'::jsonb),
  'auth_uid_available',pg_catalog.to_regprocedure('auth.uid()') is not null,
  'auth_storage',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(r)
    order by r.schema_name,r.relation_name) from auth_storage r),'[]'::jsonb),
  'api_and_operator_roles',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',rolname,'superuser',rolsuper,'bypass_rls',rolbypassrls) order by rolname)
    from pg_catalog.pg_roles where rolname in ('anon','authenticated','service_role',current_user)),'[]'::jsonb),
  'role_memberships',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'member',member.rolname,'granted_role',parent.rolname,'admin_option',m.admin_option) order by member.rolname,parent.rolname)
    from pg_catalog.pg_auth_members m join pg_catalog.pg_roles parent on parent.oid=m.roleid
    join pg_catalog.pg_roles member on member.oid=m.member
    where member.rolname in ('anon','authenticated','service_role',current_user)),'[]'::jsonb),
  'api_schema_permissions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'schema',n.nspname,'owner',pg_catalog.pg_get_userbyid(n.nspowner),
    'usage',pg_catalog.has_schema_privilege(r.oid,n.oid,'USAGE'),
    'create',pg_catalog.has_schema_privilege(r.oid,n.oid,'CREATE')) order by r.rolname,n.nspname)
    from pg_catalog.pg_roles r cross join pg_catalog.pg_namespace n
    where r.rolname in ('anon','authenticated','service_role') and n.nspname in ('public','private','extensions')),'[]'::jsonb),
  'default_privileges',pg_catalog.jsonb_build_object(
    'records',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
      'creator_role',pg_catalog.pg_get_userbyid(d.defaclrole),
      'schema',coalesce(n.nspname,'<global>'),'object_type',d.defaclobjtype,'grants',d.defaclacl)
      order by d.defaclrole,d.defaclnamespace,d.defaclobjtype)
      from pg_catalog.pg_default_acl d left join pg_catalog.pg_namespace n on n.oid=d.defaclnamespace
      where d.defaclnamespace=0 or n.nspname in ('public','private','extensions')),'[]'::jsonb),
    'limits','Creator-specific defaults, not existing-object permissions or hosted exposed-schema proof. Missing records do not remove built-in defaults such as PUBLIC function EXECUTE. No defaults are changed.'),
  'extensions',pg_catalog.jsonb_build_object(
    'installed',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(e) order by e.name) from extension_inventory e),'[]'::jsonb),
    'required_available',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
      'name',name,'default_version',default_version,'installed_version',installed_version) order by name)
      from pg_catalog.pg_available_extensions where name in ('btree_gist','pgtap')),'[]'::jsonb),
    'pgtap_finish_boolean_available',pg_catalog.to_regprocedure('extensions.finish(boolean)') is not null),
  'rls_policies',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(p)
    order by p.schema_name,p.relation_name,p.policyname) from rls_policies p),'[]'::jsonb),
  'application_functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(f)
    order by f.schema_name,f.function_name,f.arguments) from application_functions f),'[]'::jsonb),
  'auth_application_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t)
    order by t.schema_name,t.relation_name,t.trigger_name) from relevant_triggers t),'[]'::jsonb),
  'event_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.trigger_name) from event_triggers t),'[]'::jsonb),
  'potential_migration_conflicts',pg_catalog.jsonb_build_object(
    'private_schema_already_exists',exists(select 1 from pg_catalog.pg_namespace where nspname='private'),
    'public_private_relations_need_review',exists(select 1 from application_relations),
    'non_extension_functions_need_review',exists(select 1 from application_functions where not extension_owned),
    'existing_auth_hooks_need_review',exists(select 1 from relevant_triggers where schema_name='auth'),
    'existing_event_triggers_need_review',exists(select 1 from event_triggers),
    'btree_gist_schema_conflict',exists(select 1 from extension_inventory where name='btree_gist' and schema_name<>'extensions'),
    'pgtap_schema_conflict',exists(select 1 from extension_inventory where name='pgtap' and schema_name<>'extensions')),
  'presence_check',pg_catalog.jsonb_build_object(
    'catalog_prerequisites_met',(select pg_catalog.bool_and(coalesce(
      r.exists and r.kind='r' and not r.has_inheritance_children and r.session_schema_usage
      and r.session_select and not r.rls_applies_to_session,false)) from auth_storage r),
    'manual_review_required',true,
    'next_step','Share this summary before running the separate data-presence script in the same project and role.',
    'no_data_presence_queries_executed',true,
    'empty_or_disposable_not_established',true),
  'limits','Row estimates are not exact counts. Policies/owners are not runtime security validation. Other-schema data, hooks and hosted API exposure require review. No credentials, SQL bodies or application record contents are included.'
) as preflight_summary;
rollback;
