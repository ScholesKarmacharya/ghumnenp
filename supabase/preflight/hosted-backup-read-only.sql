-- Only Ghumne enyfguwoqhcprqeuhain. Metadata for a private logical export.
-- Never read role passwords, subscription connection info, Vault contents,
-- foreign-server options or any application/Auth/Storage record columns.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with dump_relations as (
  select c.oid,n.nspname as schema_name,c.relname as relation_name,c.relkind as kind,
    pg_catalog.pg_get_userbyid(c.relowner) as owner,
    pg_catalog.has_schema_privilege(current_user,n.oid,'USAGE') as schema_usage,
    pg_catalog.has_table_privilege(current_user,c.oid,'SELECT') as can_select,
    case when c.relkind in ('r','p') then pg_catalog.row_security_active(c.oid) else false end as rls_applies,
    exists(select 1 from pg_catalog.pg_depend d where d.classid='pg_catalog.pg_class'::regclass
      and d.objid=c.oid and d.deptype='e') as extension_owned,
    exists(select 1 from pg_catalog.pg_extension e where c.oid=any(e.extconfig)) as extension_config_data
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname not like 'pg_%' and n.nspname<>'information_schema'
    and c.relkind in ('r','p','m','f')
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'database_size_bytes',pg_catalog.pg_database_size(pg_catalog.current_database()),
  'relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(r)
    order by r.schema_name,r.relation_name) from dump_relations r),'[]'::jsonb),
  'all_local_tables_readable_without_policy_filter',coalesce((select pg_catalog.bool_and(
    r.schema_usage and r.can_select and not r.rls_applies)
    from dump_relations r where r.kind in ('r','p','m')),false),
  'foreign_table_count',(select pg_catalog.count(*) from dump_relations where kind='f'),
  'large_object_count',(select pg_catalog.count(*) from pg_catalog.pg_largeobject_metadata),
  'subscription_count',(select pg_catalog.count(*) from pg_catalog.pg_subscription),
  'private_schema_exists',exists(select 1 from pg_catalog.pg_namespace where nspname='private'),
  'migration_history_exists',pg_catalog.to_regclass('supabase_migrations.schema_migrations') is not null,
  'application_relation_count',(select pg_catalog.count(*) from dump_relations where schema_name in ('public','private')),
  'limits','Separate snapshot, not the dump snapshot. No record contents read. Readability/RLS metadata is not complete archive coverage or restore proof. Extension-owned tables may have filtered/omitted data; compare archive contents. No role/RLS/settings change authorized.'
) as backup_preflight;
rollback;
