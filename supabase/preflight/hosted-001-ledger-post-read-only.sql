-- AFTER separately approved bookkeeping only, project enyfguwoqhcprqeuhain.
-- Do not run against the currently absent table during preparation.
-- Stored SQL is hashed as inert text, never executed or returned.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with ledger as (
  select c.oid,c.relname,c.relkind,c.relowner,c.relacl,c.relrowsecurity,c.relforcerowsecurity
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where n.nspname='supabase_migrations' and c.relname='schema_migrations'
), api_roles as (
  select oid,rolname from pg_catalog.pg_roles where rolname in ('anon','authenticated','service_role')
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'schema',coalesce((select pg_catalog.jsonb_build_object(
    'owner',pg_catalog.pg_get_userbyid(n.nspowner),'grants',n.nspacl)
    from pg_catalog.pg_namespace n where n.nspname='supabase_migrations'),'null'::jsonb),
  'table',coalesce((select pg_catalog.jsonb_build_object(
    'kind',t.relkind,'owner',pg_catalog.pg_get_userbyid(t.relowner),'grants',t.relacl,
    'rls_enabled',t.relrowsecurity,'rls_forced',t.relforcerowsecurity,
    'rls_applies_to_session',pg_catalog.row_security_active(t.oid)) from ledger t),'null'::jsonb),
  'relations',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'kind',c.relkind) order by c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where n.nspname='supabase_migrations'),'[]'::jsonb),
  'columns',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',a.attname,'type',pg_catalog.format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,'grants',a.attacl)
    order by a.attnum) from ledger t join pg_catalog.pg_attribute a on a.attrelid=t.oid
    where a.attnum>0 and not a.attisdropped),'[]'::jsonb),
  'constraints',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.conname,'type',c.contype,'validated',c.convalidated,
    'definition',pg_catalog.pg_get_constraintdef(c.oid)) order by c.conname)
    from ledger t join pg_catalog.pg_constraint c on c.conrelid=t.oid),'[]'::jsonb),
  'indexes',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'name',c.relname,'primary',i.indisprimary,'unique',i.indisunique,
    'valid',i.indisvalid,'ready',i.indisready) order by c.relname)
    from ledger t join pg_catalog.pg_index i on i.indrelid=t.oid
    join pg_catalog.pg_class c on c.oid=i.indexrelid),'[]'::jsonb),
  'schema_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'usage',pg_catalog.has_schema_privilege(r.oid,n.oid,'USAGE'),
    'create',pg_catalog.has_schema_privilege(r.oid,n.oid,'CREATE')) order by r.rolname)
    from api_roles r cross join pg_catalog.pg_namespace n where n.nspname='supabase_migrations'),'[]'::jsonb),
  'table_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'select',pg_catalog.has_table_privilege(r.oid,t.oid,'SELECT'),
    'insert',pg_catalog.has_table_privilege(r.oid,t.oid,'INSERT'),
    'update',pg_catalog.has_table_privilege(r.oid,t.oid,'UPDATE'),
    'delete',pg_catalog.has_table_privilege(r.oid,t.oid,'DELETE'),
    'truncate',pg_catalog.has_table_privilege(r.oid,t.oid,'TRUNCATE'),
    'references',pg_catalog.has_table_privilege(r.oid,t.oid,'REFERENCES'),
    'trigger',pg_catalog.has_table_privilege(r.oid,t.oid,'TRIGGER'),
    'maintain',pg_catalog.has_table_privilege(r.oid,t.oid,'MAINTAIN')) order by r.rolname)
    from api_roles r cross join ledger t),'[]'::jsonb),
  'column_access',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'role',r.rolname,'column',a.attname,'select',pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'SELECT'),
    'insert',pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'INSERT'),
    'update',pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'UPDATE'),
    'references',pg_catalog.has_column_privilege(r.oid,t.oid,a.attnum,'REFERENCES'))
    order by r.rolname,a.attnum) from api_roles r cross join ledger t
    join pg_catalog.pg_attribute a on a.attrelid=t.oid where a.attnum>0 and not a.attisdropped),'[]'::jsonb),
  'noninternal_triggers',coalesce((select pg_catalog.jsonb_agg(t.tgname order by t.tgname)
    from ledger l join pg_catalog.pg_trigger t on t.tgrelid=l.oid where not t.tgisinternal),'[]'::jsonb),
  'policies',coalesce((select pg_catalog.jsonb_agg(p.policyname order by p.policyname)
    from pg_catalog.pg_policies p where p.schemaname='supabase_migrations' and p.tablename='schema_migrations'),'[]'::jsonb),
  'history',pg_catalog.jsonb_build_object(
    'row_count',case when not pg_catalog.row_security_active('supabase_migrations.schema_migrations'::regclass)
      then (select pg_catalog.count(*) from supabase_migrations.schema_migrations) else null end,
    'expected_version_rows',case when not pg_catalog.row_security_active('supabase_migrations.schema_migrations'::regclass)
      then (select pg_catalog.count(*) from supabase_migrations.schema_migrations where version='202610200001') else null end,
    'source_metadata',case when not pg_catalog.row_security_active('supabase_migrations.schema_migrations'::regclass)
      then coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
        'version',h.version,'name',h.name,'statement_elements',pg_catalog.cardinality(h.statements),
        'array_dimensions',pg_catalog.array_ndims(h.statements),'array_lower',pg_catalog.array_lower(h.statements,1),
        'array_upper',pg_catalog.array_upper(h.statements,1),
        'source_utf8_bytes',pg_catalog.octet_length(pg_catalog.convert_to(h.statements[1],'UTF8')),
        'source_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(h.statements[1],'UTF8')),'hex')))
        from (select version,name,statements from supabase_migrations.schema_migrations
          where version='202610200001' limit 2) h),'[]'::jsonb) else null end),
  'limits','Post-bookkeeping only. Counts/hash/ACLs do not execute stored SQL or validate runtime RLS/Auth/recovery. Unexpected structure, NULL, grants or source hash is a STOP; do not repair/replay automatically.'
) as migration_001_ledger_review;
rollback;
