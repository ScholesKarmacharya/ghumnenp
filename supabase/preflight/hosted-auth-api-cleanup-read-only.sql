-- Ghumne enyfguwoqhcprqeuhain only. Catalog inspection, not an Auth/API test.
-- No user/session/token/audit records, secrets, Auth hook URIs or source bodies.
-- Function/default definitions are fingerprinted inside PostgreSQL, never run.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with foreign_keys as (
  select c.oid,c.conname,c.conrelid,c.confrelid,c.confdeltype,c.confupdtype,
    c.condeferrable,c.condeferred,c.convalidated,
    ns.nspname as source_schema,s.relname as source_table,
    nt.nspname as target_schema,t.relname as target_table
  from pg_catalog.pg_constraint c
  join pg_catalog.pg_class s on s.oid=c.conrelid
  join pg_catalog.pg_namespace ns on ns.oid=s.relnamespace
  join pg_catalog.pg_class t on t.oid=c.confrelid
  join pg_catalog.pg_namespace nt on nt.oid=t.relnamespace
  where c.contype='f'
), limited_foreign_keys as (
  select * from foreign_keys order by source_schema,source_table,conname limit 500
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'foreign_key_count',(select pg_catalog.count(*) from foreign_keys),
  'foreign_key_list_complete',(select pg_catalog.count(*)<=500 from foreign_keys),
  'foreign_keys',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',f.conname,'source_schema',f.source_schema,'source_table',f.source_table,
    'target_schema',f.target_schema,'target_table',f.target_table,
    'delete_action',f.confdeltype,'update_action',f.confupdtype,
    'deferrable',f.condeferrable,'initially_deferred',f.condeferred,'validated',f.convalidated,
    'definition',pg_catalog.pg_get_constraintdef(f.oid))
    order by f.source_schema,f.source_table,f.conname)
    from limited_foreign_keys f),'[]'::jsonb),
  'auth_relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'kind',c.relkind,'owner',pg_catalog.pg_get_userbyid(c.relowner),
    'rls_enabled',c.relrowsecurity,'rls_forced',c.relforcerowsecurity)
    order by c.relname) from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname='auth' and c.relkind in ('r','p','v','m','f','S')),'[]'::jsonb),
  'auth_columns',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'table',c.relname,'column',a.attname,'type',pg_catalog.format_type(a.atttypid,a.atttypmod),
    'not_null',a.attnotnull,'identity',a.attidentity,'generated',a.attgenerated,
    'default_sha256',case when d.oid is not null then pg_catalog.encode(pg_catalog.sha256(
      pg_catalog.convert_to(pg_catalog.pg_get_expr(d.adbin,d.adrelid),'UTF8')),'hex') else null end)
    order by c.relname,a.attnum) from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    join pg_catalog.pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
    left join pg_catalog.pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
    where n.nspname='auth' and c.relkind in ('r','p')),'[]'::jsonb),
  'noninternal_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'table',c.relname,'name',t.tgname,'enabled',t.tgenabled,'type',t.tgtype,
    'function_schema',fn.nspname,'function_name',p.proname,
    'function_owner',pg_catalog.pg_get_userbyid(p.proowner),'security_definer',p.prosecdef,
    'body_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p.prosrc,'UTF8')),'hex'))
    order by n.nspname,c.relname,t.tgname) from pg_catalog.pg_trigger t
    join pg_catalog.pg_class c on c.oid=t.tgrelid
    join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    join pg_catalog.pg_proc p on p.oid=t.tgfoid
    join pg_catalog.pg_namespace fn on fn.oid=p.pronamespace
    where not t.tgisinternal and n.nspname in ('auth','public','private')),'[]'::jsonb),
  'auth_sequences',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'owner',pg_catalog.pg_get_userbyid(c.relowner),
    'start',s.seqstart,'increment',s.seqincrement,'minimum',s.seqmin,'maximum',s.seqmax,
    'cycles',s.seqcycle,'cache',s.seqcache)
    order by c.relname) from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    join pg_catalog.pg_sequence s on s.seqrelid=c.oid where n.nspname='auth'),'[]'::jsonb),
  'auth_operator',coalesce((select pg_catalog.jsonb_build_object(
    'name',r.rolname,'superuser',r.rolsuper,'bypass_rls',r.rolbypassrls,
    'users_insert',pg_catalog.has_table_privilege(r.oid,'auth.users','INSERT'),
    'users_update',pg_catalog.has_table_privilege(r.oid,'auth.users','UPDATE'),
    'users_delete',pg_catalog.has_table_privilege(r.oid,'auth.users','DELETE'))
    from pg_catalog.pg_roles r where r.rolname='supabase_auth_admin'),'null'::jsonb),
  'limits','Catalog only. FK metadata is not a successful Auth API deletion or cleanup test. No Auth record contents, hook configuration, external logs, SMTP, token values or sequence state were read. Unknown/truncated dependencies require STOP. Do not create users or execute cleanup from this file.'
) as auth_api_cleanup_review;
rollback;
