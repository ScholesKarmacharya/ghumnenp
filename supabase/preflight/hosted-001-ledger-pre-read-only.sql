-- Before bookkeeping only, project enyfguwoqhcprqeuhain.
-- Catalog metadata only. An existing history schema/table is a STOP, not empty history.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only'),
    'server_encoding',pg_catalog.current_setting('server_encoding')),
  'history_schema',coalesce((select pg_catalog.jsonb_build_object(
    'owner',pg_catalog.pg_get_userbyid(n.nspowner),'grants',n.nspacl)
    from pg_catalog.pg_namespace n where n.nspname='supabase_migrations'),'null'::jsonb),
  'history_table_exists',pg_catalog.to_regclass('supabase_migrations.schema_migrations') is not null,
  'history_relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'kind',c.relkind) order by c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname='supabase_migrations'),'[]'::jsonb),
  'application_relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'name',c.relname,'kind',c.relkind) order by n.nspname,c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname in ('public','private') and c.relkind in ('r','p','v','m','f','S')),'[]'::jsonb),
  'application_functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'name',p.proname,'arguments',pg_catalog.pg_get_function_identity_arguments(p.oid))
    order by n.nspname,p.proname,p.oid)
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
    where n.nspname in ('public','private')),'[]'::jsonb),
  'can_create_schema',pg_catalog.has_database_privilege(current_user,pg_catalog.current_database(),'CREATE'),
  'core_sha256_available',pg_catalog.to_regprocedure('pg_catalog.sha256(bytea)') is not null,
  'core_sha256_execute',case when pg_catalog.to_regprocedure('pg_catalog.sha256(bytea)') is not null
    then pg_catalog.has_function_privilege(current_user,'pg_catalog.sha256(bytea)','EXECUTE') else false end,
  'limits','Compare with the whole post-001 metadata query and committed execution receipt. No history row or application record is read. Labels/structural guards alone do not prove project identity or actual migration execution.'
) as migration_001_ledger_precheck;
rollback;
