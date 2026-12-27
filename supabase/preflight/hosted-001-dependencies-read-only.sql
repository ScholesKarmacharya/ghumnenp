-- Ghumne enyfguwoqhcprqeuhain only. Catalog metadata; no stored records/secrets.
-- Do not retrieve pg_settings wholesale, arbitrary GUCs, role passwords,
-- function bodies, subscription connection strings or foreign-server options.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'name',c.relname,'kind',c.relkind,
    'owner',pg_catalog.pg_get_userbyid(c.relowner),'estimated_rows',c.reltuples,
    'rls_enabled',c.relrowsecurity,'rls_forced',c.relforcerowsecurity)
    order by n.nspname,c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname not like 'pg_%' and n.nspname<>'information_schema'
      and c.relkind in ('r','p','v','m','f','S')),'[]'::jsonb),
  'auth_user_id',coalesce((select pg_catalog.jsonb_build_object(
    'type',pg_catalog.format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,
    'unconditional_unique_key',exists(select 1 from pg_catalog.pg_index i
      where i.indrelid=c.oid and i.indisunique and i.indisvalid and i.indisready and i.indimmediate
        and i.indnkeyatts=1 and i.indkey[0]=a.attnum and i.indpred is null and i.indexprs is null))
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    join pg_catalog.pg_attribute a on a.attrelid=c.oid
    where n.nspname='auth' and c.relname='users' and a.attname='id' and not a.attisdropped),'null'::jsonb),
  'dependency_functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'name',p.proname,'owner',pg_catalog.pg_get_userbyid(p.proowner),
    'return_type',pg_catalog.format_type(p.prorettype,null),
    'security_definer',p.prosecdef,
    'operator_execute',pg_catalog.has_function_privilege(current_user,p.oid,'EXECUTE'))
    order by n.nspname,p.proname)
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
    where p.pronargs=0 and ((n.nspname='auth' and p.proname='uid')
      or (n.nspname='pg_catalog' and p.proname in ('gen_random_uuid','now','clock_timestamp')))),'[]'::jsonb),
  'event_trigger_functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'trigger',e.evtname,'schema',n.nspname,'function',p.proname,
    'function_owner',pg_catalog.pg_get_userbyid(p.proowner),'security_definer',p.prosecdef,
    'grants',p.proacl,'search_path',(select o.option_value from pg_catalog.pg_options_to_table(p.proconfig) o
      where o.option_name='search_path')) order by e.evtname)
    from pg_catalog.pg_event_trigger e join pg_catalog.pg_proc p on p.oid=e.evtfoid
    join pg_catalog.pg_namespace n on n.oid=p.pronamespace),'[]'::jsonb),
  'session_settings',coalesce((select pg_catalog.jsonb_object_agg(name,setting)
    from pg_catalog.pg_settings where name in
      ('search_path','check_function_bodies','row_security','session_replication_role',
       'default_transaction_read_only','transaction_read_only','statement_timeout',
       'lock_timeout','idle_in_transaction_session_timeout','server_encoding')),'{}'::jsonb),
  'database_role_settings',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'database',case when s.setdatabase=0 then '<all>' else d.datname end,
    'role',case when s.setrole=0 then '<all>' else r.rolname end,
    'reviewed_options',coalesce((select pg_catalog.jsonb_object_agg(o.option_name,o.option_value)
      from pg_catalog.pg_options_to_table(s.setconfig) o where o.option_name in
        ('search_path','check_function_bodies','row_security','session_replication_role',
         'default_transaction_read_only','statement_timeout','lock_timeout',
         'idle_in_transaction_session_timeout')),'{}'::jsonb)) order by s.setdatabase,s.setrole)
    from pg_catalog.pg_db_role_setting s left join pg_catalog.pg_database d on d.oid=s.setdatabase
    left join pg_catalog.pg_roles r on r.oid=s.setrole
    where (s.setdatabase=0 or d.datname=pg_catalog.current_database())
      and (s.setrole=0 or r.rolname in
        (current_user,'authenticator','anon','authenticated','service_role',
         'supabase_auth_admin','supabase_storage_admin'))),'[]'::jsonb),
  'publications',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',p.pubname,'owner',pg_catalog.pg_get_userbyid(p.pubowner),'all_tables',p.puballtables,
    'insert',p.pubinsert,'update',p.pubupdate,'delete',p.pubdelete,'truncate',p.pubtruncate)
    order by p.pubname) from pg_catalog.pg_publication p),'[]'::jsonb),
  'publication_tables',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'publication',p.pubname,'schema',p.schemaname,'table',p.tablename)
    order by p.pubname,p.schemaname,p.tablename) from pg_catalog.pg_publication_tables p),'[]'::jsonb),
  'limits','Catalog only. Estimates are not data-presence proof. Session settings include this connection/transaction overrides, not a pristine baseline. Only named settings are returned. Auth/SMTP/provider/platform secrets/settings and other-schema record contents remain uninspected. No runtime migration, signup, policy or recovery test executed.'
) as migration_001_dependencies;
rollback;
