-- REVIEW ONLY: run in the exact Ghumne development SQL Editor, never a project list.
-- Catalog queries only. This does not apply a migration or enable an extension.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select current_database() as database_name, current_user as migration_role,
  current_setting('server_version') as postgres_version,
  current_setting('server_version_num')::integer>=170000 as postgres_17_or_later;
select to_regclass('auth.users') is not null as auth_users_available,
  to_regprocedure('auth.uid()') is not null as auth_uid_available,
  has_schema_privilege(current_user,'public','CREATE') as can_create_public_objects;
select rolname, rolbypassrls from pg_catalog.pg_roles
where rolname in ('anon','authenticated','service_role',current_user);
select parent.rolname as granted_role,member.rolname as member_role,m.admin_option
from pg_catalog.pg_auth_members m join pg_catalog.pg_roles parent on parent.oid=m.roleid
join pg_catalog.pg_roles member on member.oid=m.member
where member.rolname in ('anon','authenticated','service_role',current_user)
order by member.rolname,parent.rolname;
select nspname,pg_catalog.pg_get_userbyid(nspowner) as schema_owner,nspacl
from pg_catalog.pg_namespace
where nspname not like 'pg_%' and nspname<>'information_schema' order by nspname;
-- An empty result is required for the new application schema.
select n.nspname as schema_name,c.relname as existing_relation,c.relkind,
  pg_catalog.pg_get_userbyid(c.relowner) as relation_owner,
  c.relrowsecurity as rls_enabled,c.relforcerowsecurity as rls_forced,c.relacl
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname in ('public','private') and c.relkind in ('r','p','v','m','f')
order by n.nspname,c.relname;
-- Estimates locate possible data, but zero/-1 estimates never prove an empty table.
select n.nspname as schema_name,c.relname,c.relkind,c.reltuples as estimated_rows
from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
where n.nspname not like 'pg_%' and n.nspname<>'information_schema'
  and c.relkind in ('r','p','m','f') order by n.nspname,c.relname;
-- Existing signup hooks/event triggers can affect future signups or migration DDL.
-- Never output trigger arguments or function bodies: they may contain secrets.
select n.nspname as schema_name,c.relname,t.tgname,t.tgenabled,
  fn.nspname as function_schema,p.proname as function_name,
  pg_catalog.pg_get_userbyid(p.proowner) as function_owner
from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid=t.tgrelid
join pg_catalog.pg_namespace n on n.oid=c.relnamespace
join pg_catalog.pg_proc p on p.oid=t.tgfoid
join pg_catalog.pg_namespace fn on fn.oid=p.pronamespace
where not t.tgisinternal and (n.nspname in ('public','private') or (n.nspname='auth' and c.relname='users'))
order by n.nspname,c.relname,t.tgname;
select e.evtname,e.evtevent,e.evtenabled,
  pg_catalog.pg_get_userbyid(e.evtowner) as event_trigger_owner,
  n.nspname as function_schema,p.proname as function_name
from pg_catalog.pg_event_trigger e join pg_catalog.pg_proc p on p.oid=e.evtfoid
join pg_catalog.pg_namespace n on n.oid=p.pronamespace order by e.evtname;
-- Metadata only: no application rows, Auth users, contacts or SQL bodies.
select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
from pg_catalog.pg_policies where schemaname in ('public','private')
order by schemaname,tablename,policyname;
select table_schema,table_name,grantee,privilege_type,is_grantable
from information_schema.table_privileges where table_schema in ('public','private')
order by table_schema,table_name,grantee,privilege_type;
select table_schema,table_name,column_name,grantee,privilege_type
from information_schema.column_privileges where table_schema in ('public','private')
order by table_schema,table_name,column_name,grantee,privilege_type;
select n.nspname as schema_name,p.proname,
  pg_catalog.pg_get_function_identity_arguments(p.oid) as arguments,
  pg_catalog.pg_get_userbyid(p.proowner) as function_owner,
  p.prosecdef as security_definer,
  (select o.option_value from pg_catalog.pg_options_to_table(p.proconfig) o
    where o.option_name='search_path') as function_search_path,p.proacl
from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','private') order by n.nspname,p.proname,p.oid;
select pg_catalog.pg_get_userbyid(d.defaclrole) as owner_role,
  n.nspname as schema_name,d.defaclobjtype,d.defaclacl
from pg_catalog.pg_default_acl d left join pg_catalog.pg_namespace n on n.oid=d.defaclnamespace
where d.defaclnamespace=0 or n.nspname in ('public','private')
order by owner_role,schema_name,d.defaclobjtype;
-- A null setting does not prove the hosted API excludes private: inspect its dashboard configuration.
select current_setting('pgrst.db_schemas',true) as session_api_schema_setting;
select e.extname,e.extversion,n.nspname as installed_schema
from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid=e.extnamespace
order by e.extname;
select name,default_version,installed_version from pg_catalog.pg_available_extensions
where name in ('btree_gist','pgtap');
select to_regprocedure('extensions.finish(boolean)') is not null as pgtap_finish_boolean_available,
  to_regclass('storage.objects') is not null as storage_objects_available,
  to_regclass('storage.buckets') is not null as storage_buckets_available;
select to_regclass('supabase_migrations.schema_migrations') is not null as migration_history_exists;
-- If true, run hosted-history-read-only.sql separately to inspect actual versions/names.
-- If false, record absent history; do not create/repair a history table during review.
-- Database name/role alone do NOT establish the Supabase project reference.
rollback;
