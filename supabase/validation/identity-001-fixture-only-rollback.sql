-- HELD FIXTURE-ONLY REVISION: requires separate exact-file approval. NOT read-only.
-- Target: Ghumne enyfguwoqhcprqeuhain, ONLY after 001 + ledger, BEFORE 002.
-- Native psql --no-psqlrc --set=ON_ERROR_STOP=1 only; no SQL Editor fragments.
-- Database/JWT simulation, NOT real Supabase Auth signup or HTTP API validation.
-- No configuration DML, extension/function/role/schema DDL or transaction commit.
-- All mutations target new synthetic fixtures; original suite is preserved.
begin isolation level repeatable read;
set local search_path = pg_catalog;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
set local idle_in_transaction_session_timeout = '60s';
set local transaction_timeout = '90s';

do $guard$
begin
  if current_setting('ghumne.allow_identity_fixture_only',true) is distinct from 'yes' then
    raise exception 'Separate approval and explicit identity validation opt-in required';
  end if;
  if current_database()<>'postgres' or session_user<>'postgres' or current_user<>'postgres'
     or current_setting('server_version_num')::integer not between 170000 and 179999
     or current_setting('transaction_isolation')<>'repeatable read' then
    raise exception 'Unexpected database/operator/version';
  end if;
  if (select count(*) from supabase_migrations.schema_migrations)<>1 or not exists (
    select 1 from supabase_migrations.schema_migrations
    where version='202610200001' and name='identity' and cardinality(statements)=1
      and encode(sha256(convert_to(statements[1],'UTF8')),'hex')=
      'd144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1'
  ) then raise exception 'Exactly the reviewed 001 ledger row is required'; end if;
  -- Snapshot stability is not a traffic barrier: also require an owner-confirmed quiet window.
  -- No table/advisory locks or cancellation of other sessions is used.
  if exists(select 1 from pg_stat_activity
      where datname=current_database() and pid<>pg_backend_pid() and backend_type='client backend'
        and (state is null or state='active' or xact_start is not null)) then
    raise exception 'Other active/unknown client activity or transaction: STOP, do not retry automatically';
  end if;
  if (select count(*) from pg_roles where rolname in ('anon','authenticated') and not rolsuper and not rolbypassrls)<>2
     or pg_has_role('anon','postgres','USAGE') or pg_has_role('authenticated','postgres','USAGE') then
    raise exception 'Ordinary API roles have unexpected inherited/owner privileges';
  end if;
  if row_security_active('auth.users'::regclass) or row_security_active('public.profiles'::regclass)
     or row_security_active('public.user_roles'::regclass) or row_security_active('public.audit_logs'::regclass)
     or row_security_active('auth.identities'::regclass) or row_security_active('auth.sessions'::regclass)
     or row_security_active('auth.refresh_tokens'::regclass) or row_security_active('storage.buckets'::regclass)
     or row_security_active('storage.objects'::regclass) then
    raise exception 'Operator cannot establish global presence safely';
  end if;
  if to_regclass('public.agencies') is not null or exists (
    select 1 from pg_trigger where tgrelid='public.audit_logs'::regclass and not tgisinternal
  ) then raise exception 'Later migration or unexpected audit trigger present'; end if;
  -- Stricter than UUID collision checks: stop if ANY committed identity data exists.
  if exists(select 1 from auth.users) or exists(select 1 from public.profiles)
     or exists(select 1 from public.user_roles) or exists(select 1 from public.audit_logs)
     or exists(select 1 from auth.identities) or exists(select 1 from auth.sessions)
     or exists(select 1 from auth.refresh_tokens) or exists(select 1 from storage.buckets)
     or exists(select 1 from storage.objects) then
    raise exception 'Existing identity records: this fixture scope must be reviewed again';
  end if;
  if not exists(select 1 from public.marketplace_settings where singleton
      and package_reconfirmation_days=30 and not inquiries_enabled)
     or (select count(*) from public.retention_policies)<>8
     or exists(select 1 from public.retention_policies
       where retain_days is not null or purge_enabled or policy_note<>'') then
    raise exception 'Unexpected configuration baseline';
  end if;
  if (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private')<>5
     or (select count(*) from (values
       ('private.is_admin()','fb516e3a1acc9f1fd1c075b9d4e550e7cfa9a9e05a9c3ab44783fdc0f0cecd25','sql',true),
       ('private.require_admin()','7d5bc44480928dde7894c7cca8ee533991f7872ec02dfaeb473e1f5ef3f27518','plpgsql',true),
       ('private.touch_updated_at()','c207a12c2db57a79b16533cdd96f7e3d670680cfa34eaa793798648f928a1ef3','plpgsql',false),
       ('private.bootstrap_profile()','4b118aa37649a49a9cb071192762124b66f95c4952e858aeb1d9ce013aad487c','plpgsql',true),
       ('private.write_audit(text,text,uuid,uuid,text)','c1cf7334a0ea15f210e24e84129136663100bea50023349cd5ffd2df670105cd','sql',true)
     ) e(signature,body_hash,language_name,definer)
     join pg_proc p on p.oid=to_regprocedure(e.signature) join pg_language l on l.oid=p.prolang
     where encode(sha256(convert_to(p.prosrc,'UTF8')),'hex')=e.body_hash
       and pg_get_userbyid(p.proowner)='postgres' and l.lanname=e.language_name and p.prosecdef=e.definer
       and (select o.option_value from pg_options_to_table(p.proconfig) o where o.option_name='search_path')='""')<>5 then
    raise exception 'Identity helper source/owner/language/search path differs from reviewed 001';
  end if;
  if not exists(select 1 from pg_proc p where p.oid=to_regprocedure('auth.uid()')
      and pg_get_userbyid(p.proowner)='supabase_auth_admin' and not p.prosecdef
      and encode(sha256(convert_to(p.prosrc,'UTF8')),'hex')='9ab5ea099e74ec09e83b1505c51a3647791195aed7c742dcc3f257dfc7d2f300') then
    raise exception 'Managed auth.uid fingerprint changed: review before testing';
  end if;
  if (select count(*) from pg_trigger t where not t.tgisinternal
      and t.tgrelid in ('auth.users'::regclass,'public.profiles'::regclass,'public.user_roles'::regclass,'public.audit_logs'::regclass))<>2
     or not exists(select 1 from pg_trigger where tgrelid='auth.users'::regclass and tgname='ghumne_profile_created'
       and tgenabled='O' and tgtype=5 and tgfoid=to_regprocedure('private.bootstrap_profile()'))
     or not exists(select 1 from pg_trigger where tgrelid='public.profiles'::regclass and tgname='profiles_touch'
       and tgenabled='O' and tgtype=19 and tgfoid=to_regprocedure('private.touch_updated_at()'))
     or exists(select 1 from pg_rewrite where ev_class in
       ('auth.users'::regclass,'public.profiles'::regclass,'public.user_roles'::regclass,'public.audit_logs'::regclass)) then
    raise exception 'Unexpected trigger/rewrite path';
  end if;
  -- Pin every default/generated expression reached by fixture DML. Only hashes are read.
  if (select count(*) from pg_attrdef d where d.adrelid in
      ('auth.users'::regclass,'public.profiles'::regclass,'public.user_roles'::regclass,'public.audit_logs'::regclass))<>16
     or (select count(*) from (values
       ('auth.users','phone','30863abcec5a8bb7a3d145ace474f221a46a59c0cd79229c375c4e1a2e94c032'),
       ('auth.users','phone_change','94d73403005d733bd9ac0e57787627123854798c0a01ce7f8e3b8801aa8c7d42'),
       ('auth.users','phone_change_token','94d73403005d733bd9ac0e57787627123854798c0a01ce7f8e3b8801aa8c7d42'),
       ('auth.users','confirmed_at','3cb61d5c1f3a9de4267b2a995959832005fe95e99b288a1b0280568fb0072d90'),
       ('auth.users','email_change_token_current','94d73403005d733bd9ac0e57787627123854798c0a01ce7f8e3b8801aa8c7d42'),
       ('auth.users','email_change_confirm_status','5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9'),
       ('auth.users','reauthentication_token','94d73403005d733bd9ac0e57787627123854798c0a01ce7f8e3b8801aa8c7d42'),
       ('auth.users','is_sso_user','fcbcf165908dd18a9e49f7ff27810176db8e9f63b4352213741664245224f8aa'),
       ('auth.users','is_anonymous','fcbcf165908dd18a9e49f7ff27810176db8e9f63b4352213741664245224f8aa'),
       ('public.profiles','display_name','676219f025870b893c0df8670464cfdae5f5cc073c6c44841e35f1805c6b81ce'),
       ('public.profiles','created_at','28a4dae0461e17af56e979c2095abfbe0bfc45fe9ca8abf3144338a518a1bb8f'),
       ('public.profiles','updated_at','28a4dae0461e17af56e979c2095abfbe0bfc45fe9ca8abf3144338a518a1bb8f'),
       ('public.user_roles','granted_at','28a4dae0461e17af56e979c2095abfbe0bfc45fe9ca8abf3144338a518a1bb8f'),
       ('public.audit_logs','id','eea9a3e7c2abe43835e2a6fdf92a7d1e6f145ad6dfbfd243fc5d395e5b390a33'),
       ('public.audit_logs','metadata','8001f2ba79d7ee0ed7c18f82705408c75c1e6f9ac6859477febdad7f5599c099'),
       ('public.audit_logs','created_at','28a4dae0461e17af56e979c2095abfbe0bfc45fe9ca8abf3144338a518a1bb8f')
     ) e(relation_name,column_name,expression_hash)
     join pg_attribute a on a.attrelid=to_regclass(e.relation_name) and a.attname=e.column_name and not a.attisdropped
     join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
     where encode(sha256(convert_to(pg_get_expr(d.adbin,d.adrelid),'UTF8')),'hex')=e.expression_hash)<>16 then
    raise exception 'Default/generated expressions changed: review sequence/external-call risk first';
  end if;
  if (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.singleton),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.marketplace_settings t) is distinct from 'ae69471223c64ec6569c37387e080354cd233a803dc04d3ffa86b2652f145b1c'
     or (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.data_category),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.retention_policies t) is distinct from '03b872cdc3843d770edea222dec675734c27bb4bb0d9923415663dbba879d531' then
    raise exception 'Complete configuration baseline changed: no configuration DML is permitted';
  end if;
end;
$guard$;

-- Synthetic database-only identities: no password, real inbox, email or session.
insert into auth.users(id,aud,role,email,raw_app_meta_data,raw_user_meta_data)
select id::uuid,'authenticated','authenticated',email,'{}'::jsonb,
  '{"role":"admin","roles":["admin","agency"],"display_name":"DO NOT TRUST","agency_id":"spoof"}'::jsonb
from (values
 ('1d001002-0000-4000-8000-000000000001','ghumne-identity-fixture-only-t1@example.invalid'),
 ('1d001002-0000-4000-8000-000000000002','ghumne-identity-fixture-only-t2@example.invalid'),
 ('1d001002-0000-4000-8000-000000000003','ghumne-identity-fixture-only-g1@example.invalid'),
 ('1d001002-0000-4000-8000-000000000004','ghumne-identity-fixture-only-g2@example.invalid'),
 ('1d001002-0000-4000-8000-000000000005','ghumne-identity-fixture-only-admin@example.invalid')
) f(id,email);
do $test$
begin
  if (select count(*) from public.profiles)<>5
     or exists(select 1 from public.profiles where display_name<>'' or avatar_url is not null)
     or (select count(*) from public.user_roles)<>5
     or exists(select 1 from public.user_roles where role<>'traveler') then
    raise exception 'I01 FAIL: trigger bootstrap or untrusted metadata';
  end if;
  raise notice 'I01 PASS: database trigger creates only empty profile and traveler role';
end;
$test$;
-- Trusted fixture provisioning only. These are application role rows, not DB roles.
insert into public.user_roles(user_id,role) values
 ('1d001002-0000-4000-8000-000000000003','agency'),
 ('1d001002-0000-4000-8000-000000000004','agency'),
 ('1d001002-0000-4000-8000-000000000005','admin');
insert into public.audit_logs(id,actor_id,action,target_table,target_id,reason,metadata)
values ('1d001002-0000-4000-8000-000000000101','1d001002-0000-4000-8000-000000000005',
 'identity_fixture_only_validation','profiles','1d001002-0000-4000-8000-000000000001',
 'SYNTHETIC FIXTURE-ONLY IDENTITY TEST','{"test_run":"identity-001-fixture-only"}');

set local role anon;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claims','{"role":"anon"}',true);
do $test$
declare probe text;
begin
  if current_user<>'anon' then raise exception 'I02 FAIL: wrong assertion role'; end if;
  foreach probe in array array[
    'select id from public.profiles','select user_id from public.user_roles',
    'select singleton from public.marketplace_settings','select data_category from public.retention_policies',
    'select id from public.audit_logs','select version from supabase_migrations.schema_migrations',
    'select private.is_admin()'
  ] loop
    begin
      execute probe;
      raise exception 'I02 FAIL: anon unexpectedly allowed %',probe;
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I02 PASS: anon table/ledger/private helper access denied';
end;
$test$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','1d001002-0000-4000-8000-000000000001',true),
 set_config('request.jwt.claims','{"sub":"1d001002-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $test$
declare affected bigint; probe text;
begin
  if current_user<>'authenticated' then raise exception 'I03 FAIL: wrong assertion role'; end if;
  if (select count(*) from public.profiles)<>1 or not exists(select 1 from public.profiles
      where id='1d001002-0000-4000-8000-000000000001')
     or (select count(*) from public.user_roles)<>1 or private.is_admin()
     or exists(select 1 from public.audit_logs) or exists(select 1 from public.marketplace_settings)
     or exists(select 1 from public.retention_policies) then
    raise exception 'I03 FAIL: traveler read isolation';
  end if;
  update public.profiles set display_name='SYNTHETIC TRAVELER T1',avatar_url='https://example.invalid/t1.png'
    where id='1d001002-0000-4000-8000-000000000001';
  get diagnostics affected = row_count;
  if affected<>1 or not exists(select 1 from public.profiles where display_name='SYNTHETIC TRAVELER T1') then
    raise exception 'I04 FAIL: own allowed profile update';
  end if;
  update public.profiles set display_name='UNAUTHORIZED'
    where id='1d001002-0000-4000-8000-000000000002';
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I05 FAIL: foreign profile update'; end if;
  foreach probe in array array[
    $sql$insert into public.user_roles(user_id,role) values('1d001002-0000-4000-8000-000000000001','admin')$sql$,
    $sql$update public.user_roles set role='admin' where user_id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$delete from public.user_roles where user_id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set id=id where id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set created_at=created_at where id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set updated_at=updated_at where id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$insert into public.profiles(id) values('1d001002-0000-4000-8000-000000000001')$sql$,
    $sql$delete from public.profiles where id='1d001002-0000-4000-8000-000000000001'$sql$,
    $sql$insert into public.audit_logs(id,actor_id,action,target_table,reason) values('1d001002-0000-4000-8000-000000000102','1d001002-0000-4000-8000-000000000001','identity_fixture_only_forbidden','profiles','SYNTHETIC FIXTURE-ONLY DENIAL')$sql$,
    $sql$update public.audit_logs set reason='UNAUTHORIZED' where id='1d001002-0000-4000-8000-000000000101'$sql$,
    $sql$delete from public.audit_logs where id='1d001002-0000-4000-8000-000000000101'$sql$,
    'select private.require_admin()',
    $sql$select private.write_audit('identity_fixture_only_forbidden','profiles','1d001002-0000-4000-8000-000000000001',null,'SYNTHETIC FIXTURE-ONLY DENIAL')$sql$,
    'select version from supabase_migrations.schema_migrations'
  ] loop
    begin
      execute probe;
      raise exception 'I06 FAIL: restricted operation unexpectedly allowed %',probe;
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I03-I06 PASS: traveler isolation, own edits, foreign fixture edits and escalation restrictions';
end;
$test$;
reset role;

-- Mirror private reads for traveler T2 and each agency-role identity.
set local role authenticated;
do $test$
declare actor uuid; expected_roles integer; affected bigint;
begin
  if current_user<>'authenticated' then raise exception 'I07 FAIL: wrong assertion role'; end if;
  foreach actor in array array[
    '1d001002-0000-4000-8000-000000000002'::uuid,
    '1d001002-0000-4000-8000-000000000003'::uuid,
    '1d001002-0000-4000-8000-000000000004'::uuid
  ] loop
    perform set_config('request.jwt.claim.sub',actor::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'role','authenticated')::text,true);
    expected_roles := case when actor='1d001002-0000-4000-8000-000000000002' then 1 else 2 end;
    if (select count(*) from public.profiles)<>1 or not exists(select 1 from public.profiles where id=actor)
       or (select count(*) from public.user_roles)<>expected_roles or private.is_admin()
       or exists(select 1 from public.user_roles where user_id<>actor)
       or exists(select 1 from public.audit_logs) or exists(select 1 from public.marketplace_settings)
       or exists(select 1 from public.retention_policies) then
      raise exception 'I07 FAIL: mirrored traveler/agency-role isolation';
    end if;
    update public.profiles set display_name=case when expected_roles=2 then 'SYNTHETIC AGENCY ROLE' else '' end
      where id=actor;
    get diagnostics affected = row_count;
    if affected<>1 then raise exception 'I07 FAIL: mirrored own profile edit'; end if;
    update public.profiles set display_name='UNAUTHORIZED'
      where id='1d001002-0000-4000-8000-000000000001';
    get diagnostics affected = row_count;
    if affected<>0 then raise exception 'I07 FAIL: mirrored foreign profile edit'; end if;
    begin
      insert into public.user_roles(user_id,role) values(actor,'admin');
      raise exception 'I07 FAIL: mirrored self-admin escalation';
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I07 PASS: T2/G1/G2 own reads/edits, foreign edits and self-admin restrictions';
end;
$test$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','1d001002-0000-4000-8000-000000000005',true),
 set_config('request.jwt.claims','{"sub":"1d001002-0000-4000-8000-000000000005","role":"authenticated"}',true);
do $test$
declare affected bigint; probe text;
begin
  if current_user<>'authenticated' then raise exception 'I08 FAIL: wrong assertion role'; end if;
  if not private.is_admin() or (select count(*) from public.profiles)<>5
     or (select count(*) from public.user_roles)<>8 or (select count(*) from public.audit_logs)<>1
     or (select count(*) from public.marketplace_settings)<>1
     or (select count(*) from public.retention_policies)<>8 then
    raise exception 'I08 FAIL: intentional admin read access';
  end if;
  update public.profiles set display_name='SYNTHETIC ADMIN'
    where id='1d001002-0000-4000-8000-000000000005';
  get diagnostics affected = row_count;
  if affected<>1 then raise exception 'I09 FAIL: admin own profile edit'; end if;
  update public.profiles set display_name='UNAUTHORIZED'
    where id='1d001002-0000-4000-8000-000000000002';
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I09 FAIL: admin foreign profile edit'; end if;
  -- I10 is catalog/read-only coverage. Configuration UPDATE behavior is DEFERRED.
  if not has_table_privilege(current_user,'public.marketplace_settings','UPDATE')
     or not has_table_privilege(current_user,'public.retention_policies','UPDATE') then
    raise exception 'I10 FAIL: declared configuration UPDATE privilege missing';
  end if;
  if (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.singleton),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.marketplace_settings t) is distinct from 'ae69471223c64ec6569c37387e080354cd233a803dc04d3ffa86b2652f145b1c'
     or (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.data_category),'[]'::jsonb)::text,'UTF8')),'hex')
        from public.retention_policies t) is distinct from '03b872cdc3843d770edea222dec675734c27bb4bb0d9923415663dbba879d531' then
    raise exception 'I10 FAIL: configuration fingerprint changed';
  end if;
  foreach probe in array array[
    $sql$insert into public.user_roles(user_id,role) values('1d001002-0000-4000-8000-000000000005','agency')$sql$,
    $sql$update public.user_roles set role='agency' where user_id='1d001002-0000-4000-8000-000000000005' and role='admin'$sql$,
    $sql$delete from public.user_roles where user_id='1d001002-0000-4000-8000-000000000005' and role='admin'$sql$,
    $sql$insert into public.audit_logs(id,actor_id,action,target_table,reason) values('1d001002-0000-4000-8000-000000000102','1d001002-0000-4000-8000-000000000001','identity_fixture_only_forbidden','profiles','SYNTHETIC FIXTURE-ONLY DENIAL')$sql$,
    $sql$delete from public.audit_logs where id='1d001002-0000-4000-8000-000000000101'$sql$,
    'select private.require_admin()'
  ] loop
    begin
      execute probe;
      raise exception 'I11 FAIL: admin bypassed column/helper/write grants %',probe;
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I08-I11 PASS: admin reads/config metadata only (configuration write tests DEFERRED), direct-write limits';
end;
$test$;
reset role;

-- Trusted operator verifies hidden records unchanged, then tests FK deletion order.
do $test$
begin
  if current_user<>'postgres' then raise exception 'I12 FAIL: wrong verification role'; end if;
  if not exists(select 1 from public.profiles where id='1d001002-0000-4000-8000-000000000002' and display_name='')
     or (select count(*) from public.user_roles)<>8 or (select count(*) from public.audit_logs)<>1 then
    raise exception 'I12 FAIL: a negative write changed a hidden fixture';
  end if;
  begin
    delete from auth.users where id='1d001002-0000-4000-8000-000000000002';
    raise exception 'I13 FAIL: Auth deletion unexpectedly bypassed profile FK';
  exception when foreign_key_violation then null;
  end;
  if not exists(select 1 from auth.users where id='1d001002-0000-4000-8000-000000000002') then
    raise exception 'I13 FAIL: blocked deletion lost Auth row';
  end if;
  delete from public.user_roles where user_id='1d001002-0000-4000-8000-000000000002';
  delete from public.profiles where id='1d001002-0000-4000-8000-000000000002';
  delete from auth.users where id='1d001002-0000-4000-8000-000000000002';
  if exists(select 1 from auth.users where id='1d001002-0000-4000-8000-000000000002') then
    raise exception 'I14 FAIL: bounded child-first SQL cleanup';
  end if;
  raise notice 'I12-I14 PASS: negative writes unchanged; FK restriction and bounded SQL deletion order';
end;
$test$;
rollback;

-- Separate snapshot confirms no fixture/configuration commit. Still not Auth API proof.
begin isolation level repeatable read read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select
  not exists(select 1 from auth.users where id between '1d001002-0000-4000-8000-000000000001'::uuid and '1d001002-0000-4000-8000-000000000005'::uuid) as fixture_auth_absent,
  not exists(select 1 from public.profiles where id between '1d001002-0000-4000-8000-000000000001'::uuid and '1d001002-0000-4000-8000-000000000005'::uuid) as fixture_profiles_absent,
  not exists(select 1 from public.user_roles where user_id between '1d001002-0000-4000-8000-000000000001'::uuid and '1d001002-0000-4000-8000-000000000005'::uuid) as fixture_roles_absent,
  not exists(select 1 from public.audit_logs where id='1d001002-0000-4000-8000-000000000101') as fixture_audit_absent,
  (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.singleton),'[]'::jsonb)::text,'UTF8')),'hex')
    from public.marketplace_settings t)='ae69471223c64ec6569c37387e080354cd233a803dc04d3ffa86b2652f145b1c' as settings_unchanged,
  (select encode(sha256(convert_to(coalesce(jsonb_agg(to_jsonb(t) order by t.data_category),'[]'::jsonb)::text,'UTF8')),'hex')
    from public.retention_policies t)='03b872cdc3843d770edea222dec675734c27bb4bb0d9923415663dbba879d531' as retention_unchanged,
  (select count(*)=1 and bool_and(version='202610200001' and name='identity' and cardinality(statements)=1
    and encode(sha256(convert_to(statements[1],'UTF8')),'hex')='d144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1')
    from supabase_migrations.schema_migrations) as ledger_unchanged,
  to_regclass('public.agencies') is null as migration002_absent;
rollback;
