-- Ghumne enyfguwoqhcprqeuhain only. Use unchanged before AND after approved tests.
-- No test SQL, DDL/DML, role switch, function execution from application schemas,
-- raw Auth records, function bodies, trigger arguments or credential settings.
-- Source bodies and configuration are hashed INSIDE PostgreSQL; never returned.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
with expected_functions(signature,body_sha256) as (values
  ('private.is_admin()','fb516e3a1acc9f1fd1c075b9d4e550e7cfa9a9e05a9c3ab44783fdc0f0cecd25'),
  ('private.require_admin()','7d5bc44480928dde7894c7cca8ee533991f7872ec02dfaeb473e1f5ef3f27518'),
  ('private.touch_updated_at()','c207a12c2db57a79b16533cdd96f7e3d670680cfa34eaa793798648f928a1ef3'),
  ('private.bootstrap_profile()','4b118aa37649a49a9cb071192762124b66f95c4952e858aeb1d9ce013aad487c'),
  ('private.write_audit(text,text,uuid,uuid,text)','c1cf7334a0ea15f210e24e84129136663100bea50023349cd5ffd2df670105cd')
), touched_relations as (
  select c.oid,n.nspname,c.relname
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace
  where (n.nspname in ('public','private') and c.relkind in ('r','p','v','f'))
    or (n.nspname='auth' and c.relname='users')
)
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object(
    'database',pg_catalog.current_database(),'session_user',session_user,'current_user',current_user,
    'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'presence',pg_catalog.jsonb_build_object(
    'auth_users',case when not pg_catalog.row_security_active('auth.users'::regclass) then exists(select 1 from auth.users limit 1) else null end,
    'auth_identities',case when not pg_catalog.row_security_active('auth.identities'::regclass) then exists(select 1 from auth.identities limit 1) else null end,
    'auth_sessions',case when not pg_catalog.row_security_active('auth.sessions'::regclass) then exists(select 1 from auth.sessions limit 1) else null end,
    'auth_refresh_tokens',case when not pg_catalog.row_security_active('auth.refresh_tokens'::regclass) then exists(select 1 from auth.refresh_tokens limit 1) else null end,
    'profiles',case when not pg_catalog.row_security_active('public.profiles'::regclass) then exists(select 1 from public.profiles limit 1) else null end,
    'roles',case when not pg_catalog.row_security_active('public.user_roles'::regclass) then exists(select 1 from public.user_roles limit 1) else null end,
    'audit',case when not pg_catalog.row_security_active('public.audit_logs'::regclass) then exists(select 1 from public.audit_logs limit 1) else null end,
    'storage_buckets',case when not pg_catalog.row_security_active('storage.buckets'::regclass) then exists(select 1 from storage.buckets limit 1) else null end,
    'storage_objects',case when not pg_catalog.row_security_active('storage.objects'::regclass) then exists(select 1 from storage.objects limit 1) else null end),
  'configuration',pg_catalog.jsonb_build_object(
    'settings_sha256',case when not pg_catalog.row_security_active('public.marketplace_settings'::regclass)
      then (select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
        coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.singleton),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.marketplace_settings t) else null end,
    'retention_sha256',case when not pg_catalog.row_security_active('public.retention_policies'::regclass)
      then (select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
        coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.data_category),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.retention_policies t) else null end),
  'source_functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'signature',e.signature,'present',p.oid is not null,'owner',pg_catalog.pg_get_userbyid(p.proowner),
    'body_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p.prosrc,'UTF8')),'hex'),
    'matches_reviewed_source',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p.prosrc,'UTF8')),'hex')=e.body_sha256,
    'language',l.lanname,'security_definer',p.prosecdef,'grants',p.proacl,
    'search_path',(select o.option_value from pg_catalog.pg_options_to_table(p.proconfig) o where o.option_name='search_path'))
    order by e.signature) from expected_functions e
    left join pg_catalog.pg_proc p on p.oid=pg_catalog.to_regprocedure(e.signature)
    left join pg_catalog.pg_language l on l.oid=p.prolang),'[]'::jsonb),
  'auth_uid_fingerprint',coalesce((select pg_catalog.jsonb_build_object(
    'owner',pg_catalog.pg_get_userbyid(p.proowner),'language',l.lanname,'security_definer',p.prosecdef,
    'body_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p.prosrc,'UTF8')),'hex'))
    from pg_catalog.pg_proc p join pg_catalog.pg_language l on l.oid=p.prolang
    where p.oid=pg_catalog.to_regprocedure('auth.uid()')),'null'::jsonb),
  'noninternal_triggers',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',r.nspname,'table',r.relname,'name',t.tgname,'enabled',t.tgenabled,'type',t.tgtype,
    'function_schema',n.nspname,'function',p.proname,
    'definition_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.pg_get_triggerdef(t.oid),'UTF8')),'hex'))
    order by r.nspname,r.relname,t.tgname) from touched_relations r
    join pg_catalog.pg_trigger t on t.tgrelid=r.oid
    join pg_catalog.pg_proc p on p.oid=t.tgfoid join pg_catalog.pg_namespace n on n.oid=p.pronamespace
    where not t.tgisinternal),'[]'::jsonb),
  'rewrite_rules',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',r.nspname,'table',r.relname,'name',w.rulename,'enabled',w.ev_enabled,
    'definition_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.pg_get_ruledef(w.oid),'UTF8')),'hex'))
    order by r.nspname,r.relname,w.rulename) from touched_relations r
    join pg_catalog.pg_rewrite w on w.ev_class=r.oid),'[]'::jsonb),
  'defaults',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',r.nspname,'table',r.relname,'column',a.attname,'identity',a.attidentity,'generated',a.attgenerated,
    'expression_sha256',pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.pg_get_expr(d.adbin,d.adrelid),'UTF8')),'hex'),
    'functions',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
      'schema',n.nspname,'name',p.proname,'arguments',pg_catalog.pg_get_function_identity_arguments(p.oid)) order by n.nspname,p.proname,p.oid)
      from pg_catalog.pg_depend dep join pg_catalog.pg_proc p on dep.refclassid='pg_catalog.pg_proc'::regclass and dep.refobjid=p.oid
      join pg_catalog.pg_namespace n on n.oid=p.pronamespace
      where dep.classid='pg_catalog.pg_attrdef'::regclass and dep.objid=d.oid),'[]'::jsonb),
    'sequence_dependencies',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('schema',n.nspname,'name',s.relname) order by n.nspname,s.relname)
      from pg_catalog.pg_depend dep join pg_catalog.pg_class s on dep.refclassid='pg_catalog.pg_class'::regclass and dep.refobjid=s.oid and s.relkind='S'
      join pg_catalog.pg_namespace n on n.oid=s.relnamespace
      where dep.classid='pg_catalog.pg_attrdef'::regclass and dep.objid=d.oid),'[]'::jsonb))
    order by r.nspname,r.relname,a.attnum) from touched_relations r
    join pg_catalog.pg_attribute a on a.attrelid=r.oid and a.attnum>0 and not a.attisdropped
    join pg_catalog.pg_attrdef d on d.adrelid=r.oid and d.adnum=a.attnum),'[]'::jsonb),
  'incoming_auth_user_foreign_keys',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',n.nspname,'table',c.relname,'constraint',con.conname,'delete_action',con.confdeltype,'validated',con.convalidated)
    order by n.nspname,c.relname,con.conname) from pg_catalog.pg_constraint con
    join pg_catalog.pg_class c on c.oid=con.conrelid join pg_catalog.pg_namespace n on n.oid=c.relnamespace
    where con.contype='f' and con.confrelid=pg_catalog.to_regclass('auth.users')),'[]'::jsonb),
  'sequences',coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'schema',s.schemaname,'name',s.sequencename,'owner',s.sequenceowner,'last_value',s.last_value,
    'operator_select',pg_catalog.has_sequence_privilege(current_user,c.oid,'SELECT')) order by s.schemaname,s.sequencename)
    from pg_catalog.pg_sequences s join pg_catalog.pg_namespace n on n.nspname=s.schemaname
    join pg_catalog.pg_class c on c.relnamespace=n.oid and c.relname=s.sequencename and c.relkind='S'
    where s.schemaname in ('auth','public','private')),'[]'::jsonb),
  'limits','Same query before/after compares logical records/configuration/catalogs and readable sequence values, not WAL, transaction IDs, monitoring counters, logs, physical storage or external systems. App source hashes must match; auth.uid hash is a fingerprint, not proof of reviewed source. Auth-service hooks are not inspected here. Null/extra hook/default/rule or unexpected data is a STOP. No test or write executed.'
) as identity_safety_snapshot;
rollback;
