-- HELD: requires separate exact-file approval. NOT a read-only inspection.
-- Target: Ghumne enyfguwoqhcprqeuhain, ONLY after 001 + ledger, BEFORE 002.
-- Native psql --no-psqlrc --set=ON_ERROR_STOP=1 only; no SQL Editor fragments.
-- Database/JWT simulation, NOT real Supabase Auth signup or HTTP API validation.
-- No extension, function, role or schema DDL. Every fixture is rolled back.
begin;
set local search_path = pg_catalog;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
set local idle_in_transaction_session_timeout = '60s';

do $guard$
begin
  if current_setting('ghumne.allow_identity_validation',true) is distinct from 'yes' then
    raise exception 'Separate approval and explicit identity validation opt-in required';
  end if;
  if current_database()<>'postgres' or session_user<>'postgres' or current_user<>'postgres'
     or current_setting('server_version_num')::integer not between 170000 and 179999 then
    raise exception 'Unexpected database/operator/version';
  end if;
  if (select count(*) from supabase_migrations.schema_migrations)<>1 or not exists (
    select 1 from supabase_migrations.schema_migrations
    where version='202610200001' and name='identity' and cardinality(statements)=1
      and encode(sha256(convert_to(statements[1],'UTF8')),'hex')=
      'd144d34a2dc6187384bfbd52cb280e10480a6b92de2b27eda0544addb8f044c1'
  ) then raise exception 'Exactly the reviewed 001 ledger row is required'; end if;
  if to_regclass('public.agencies') is not null or exists (
    select 1 from pg_trigger where tgrelid='public.audit_logs'::regclass and not tgisinternal
  ) then raise exception 'Later migration or unexpected audit trigger present'; end if;
  -- Stricter than UUID collision checks: stop if ANY committed identity data exists.
  if exists(select 1 from auth.users) or exists(select 1 from public.profiles)
     or exists(select 1 from public.user_roles) or exists(select 1 from public.audit_logs) then
    raise exception 'Existing identity records: this fixture scope must be reviewed again';
  end if;
  if not exists(select 1 from public.marketplace_settings where singleton
      and package_reconfirmation_days=30 and not inquiries_enabled)
     or (select count(*) from public.retention_policies)<>8
     or exists(select 1 from public.retention_policies
       where retain_days is not null or purge_enabled or policy_note<>'') then
    raise exception 'Unexpected configuration baseline';
  end if;
end;
$guard$;

-- Synthetic database-only identities: no password, real inbox, email or session.
insert into auth.users(id,aud,role,email,raw_app_meta_data,raw_user_meta_data)
select id::uuid,'authenticated','authenticated',email,'{}'::jsonb,
  '{"role":"admin","roles":["admin","agency"],"display_name":"DO NOT TRUST","agency_id":"spoof"}'::jsonb
from (values
 ('1d001001-0000-4000-8000-000000000001','ghumne-identity-sql-t1@example.invalid'),
 ('1d001001-0000-4000-8000-000000000002','ghumne-identity-sql-t2@example.invalid'),
 ('1d001001-0000-4000-8000-000000000003','ghumne-identity-sql-g1@example.invalid'),
 ('1d001001-0000-4000-8000-000000000004','ghumne-identity-sql-g2@example.invalid'),
 ('1d001001-0000-4000-8000-000000000005','ghumne-identity-sql-admin@example.invalid')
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
 ('1d001001-0000-4000-8000-000000000003','agency'),
 ('1d001001-0000-4000-8000-000000000004','agency'),
 ('1d001001-0000-4000-8000-000000000005','admin');
insert into public.audit_logs(id,actor_id,action,target_table,target_id,reason,metadata)
values ('1d001001-0000-4000-8000-000000000101','1d001001-0000-4000-8000-000000000005',
 'identity_validation_fixture','profiles','1d001001-0000-4000-8000-000000000001',
 'SYNTHETIC ROLLBACK-ONLY IDENTITY TEST','{"test_run":"identity-001-rollback"}');

set local role anon;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claims','{"role":"anon"}',true);
do $test$
declare probe text;
begin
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
select set_config('request.jwt.claim.sub','1d001001-0000-4000-8000-000000000001',true),
 set_config('request.jwt.claims','{"sub":"1d001001-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $test$
declare affected bigint; probe text;
begin
  if (select count(*) from public.profiles)<>1 or not exists(select 1 from public.profiles
      where id='1d001001-0000-4000-8000-000000000001')
     or (select count(*) from public.user_roles)<>1 or private.is_admin()
     or exists(select 1 from public.audit_logs) or exists(select 1 from public.marketplace_settings)
     or exists(select 1 from public.retention_policies) then
    raise exception 'I03 FAIL: traveler read isolation';
  end if;
  update public.profiles set display_name='SYNTHETIC TRAVELER T1',avatar_url='https://example.invalid/t1.png'
    where id='1d001001-0000-4000-8000-000000000001';
  get diagnostics affected = row_count;
  if affected<>1 or not exists(select 1 from public.profiles where display_name='SYNTHETIC TRAVELER T1') then
    raise exception 'I04 FAIL: own allowed profile update';
  end if;
  update public.profiles set display_name='UNAUTHORIZED'
    where id='1d001001-0000-4000-8000-000000000002';
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I05 FAIL: foreign profile update'; end if;
  update public.marketplace_settings set package_reconfirmation_days=31 where singleton;
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I05 FAIL: non-admin settings update'; end if;
  update public.retention_policies set retain_days=1 where data_category='profiles';
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I05 FAIL: non-admin retention update'; end if;
  foreach probe in array array[
    $sql$insert into public.user_roles(user_id,role) values('1d001001-0000-4000-8000-000000000001','admin')$sql$,
    $sql$update public.user_roles set role='admin' where user_id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$delete from public.user_roles where user_id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set id=id where id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set created_at=created_at where id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$update public.profiles set updated_at=updated_at where id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$insert into public.profiles(id) values('1d001001-0000-4000-8000-000000000001')$sql$,
    $sql$delete from public.profiles where id='1d001001-0000-4000-8000-000000000001'$sql$,
    $sql$insert into public.audit_logs(action,target_table) values('UNAUTHORIZED','profiles')$sql$,
    $sql$update public.audit_logs set reason='UNAUTHORIZED' where id='1d001001-0000-4000-8000-000000000101'$sql$,
    $sql$delete from public.audit_logs where id='1d001001-0000-4000-8000-000000000101'$sql$,
    'select private.require_admin()',
    $sql$select private.write_audit('UNAUTHORIZED','profiles',null,null,null)$sql$,
    'select version from supabase_migrations.schema_migrations'
  ] loop
    begin
      execute probe;
      raise exception 'I06 FAIL: restricted operation unexpectedly allowed %',probe;
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I03-I06 PASS: traveler isolation, own edits, foreign/config edits and escalation restrictions';
end;
$test$;
reset role;

-- Mirror private reads for traveler T2 and each agency-role identity.
set local role authenticated;
do $test$
declare actor uuid; expected_roles integer; affected bigint;
begin
  foreach actor in array array[
    '1d001001-0000-4000-8000-000000000002'::uuid,
    '1d001001-0000-4000-8000-000000000003'::uuid,
    '1d001001-0000-4000-8000-000000000004'::uuid
  ] loop
    perform set_config('request.jwt.claim.sub',actor::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'role','authenticated')::text,true);
    expected_roles := case when actor='1d001001-0000-4000-8000-000000000002' then 1 else 2 end;
    if (select count(*) from public.profiles)<>1 or not exists(select 1 from public.profiles where id=actor)
       or (select count(*) from public.user_roles)<>expected_roles or private.is_admin()
       or exists(select 1 from public.user_roles where user_id<>actor)
       or exists(select 1 from public.audit_logs) or exists(select 1 from public.marketplace_settings) then
      raise exception 'I07 FAIL: mirrored traveler/agency-role isolation';
    end if;
    update public.profiles set display_name=case when expected_roles=2 then 'SYNTHETIC AGENCY ROLE' else '' end
      where id=actor;
    get diagnostics affected = row_count;
    if affected<>1 then raise exception 'I07 FAIL: mirrored own profile edit'; end if;
    update public.profiles set display_name='UNAUTHORIZED'
      where id='1d001001-0000-4000-8000-000000000001';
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
select set_config('request.jwt.claim.sub','1d001001-0000-4000-8000-000000000005',true),
 set_config('request.jwt.claims','{"sub":"1d001001-0000-4000-8000-000000000005","role":"authenticated"}',true);
do $test$
declare affected bigint; probe text;
begin
  if not private.is_admin() or (select count(*) from public.profiles)<>5
     or (select count(*) from public.user_roles)<>8 or (select count(*) from public.audit_logs)<>1
     or (select count(*) from public.marketplace_settings)<>1
     or (select count(*) from public.retention_policies)<>8 then
    raise exception 'I08 FAIL: intentional admin read access';
  end if;
  update public.profiles set display_name='SYNTHETIC ADMIN'
    where id='1d001001-0000-4000-8000-000000000005';
  get diagnostics affected = row_count;
  if affected<>1 then raise exception 'I09 FAIL: admin own profile edit'; end if;
  update public.profiles set display_name='UNAUTHORIZED'
    where id='1d001001-0000-4000-8000-000000000002';
  get diagnostics affected = row_count;
  if affected<>0 then raise exception 'I09 FAIL: admin foreign profile edit'; end if;
  -- Temporary changes to the TWO existing configuration rows are explicit scope.
  update public.marketplace_settings set package_reconfirmation_days=31 where singleton;
  get diagnostics affected = row_count;
  if affected<>1 then raise exception 'I10 FAIL: admin settings update'; end if;
  update public.retention_policies set retain_days=1 where data_category='profiles';
  get diagnostics affected = row_count;
  if affected<>1 then raise exception 'I10 FAIL: admin retention update'; end if;
  foreach probe in array array[
    $sql$insert into public.user_roles(user_id,role) values('1d001001-0000-4000-8000-000000000005','agency')$sql$,
    $sql$update public.user_roles set role='agency' where user_id='1d001001-0000-4000-8000-000000000005' and role='admin'$sql$,
    $sql$delete from public.user_roles where user_id='1d001001-0000-4000-8000-000000000005' and role='admin'$sql$,
    $sql$insert into public.audit_logs(action,target_table) values('UNAUTHORIZED','profiles')$sql$,
    $sql$delete from public.audit_logs where id='1d001001-0000-4000-8000-000000000101'$sql$,
    'select private.require_admin()'
  ] loop
    begin
      execute probe;
      raise exception 'I11 FAIL: admin bypassed column/helper/write grants %',probe;
    exception when insufficient_privilege then null;
    end;
  end loop;
  raise notice 'I08-I11 PASS: admin reads/config updates and remaining direct-write limits';
end;
$test$;
reset role;

-- Trusted operator verifies hidden records unchanged, then tests FK deletion order.
do $test$
begin
  if not exists(select 1 from public.profiles where id='1d001001-0000-4000-8000-000000000002' and display_name='')
     or (select count(*) from public.user_roles)<>8 or (select count(*) from public.audit_logs)<>1 then
    raise exception 'I12 FAIL: a negative write changed a hidden fixture';
  end if;
  begin
    delete from auth.users where id='1d001001-0000-4000-8000-000000000002';
    raise exception 'I13 FAIL: Auth deletion unexpectedly bypassed profile FK';
  exception when foreign_key_violation then null;
  end;
  if not exists(select 1 from auth.users where id='1d001001-0000-4000-8000-000000000002') then
    raise exception 'I13 FAIL: blocked deletion lost Auth row';
  end if;
  delete from public.user_roles where user_id='1d001001-0000-4000-8000-000000000002';
  delete from public.profiles where id='1d001001-0000-4000-8000-000000000002';
  delete from auth.users where id='1d001001-0000-4000-8000-000000000002';
  if exists(select 1 from auth.users where id='1d001001-0000-4000-8000-000000000002') then
    raise exception 'I14 FAIL: bounded child-first SQL cleanup';
  end if;
  raise notice 'I12-I14 PASS: negative writes unchanged; FK restriction and bounded SQL deletion order';
end;
$test$;
rollback;

-- Separate snapshot confirms no fixture/configuration commit. Still not Auth API proof.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select
  not exists(select 1 from auth.users where id between '1d001001-0000-4000-8000-000000000001'::uuid and '1d001001-0000-4000-8000-000000000005'::uuid) as fixture_auth_absent,
  not exists(select 1 from public.profiles where id between '1d001001-0000-4000-8000-000000000001'::uuid and '1d001001-0000-4000-8000-000000000005'::uuid) as fixture_profiles_absent,
  not exists(select 1 from public.user_roles where user_id between '1d001001-0000-4000-8000-000000000001'::uuid and '1d001001-0000-4000-8000-000000000005'::uuid) as fixture_roles_absent,
  not exists(select 1 from public.audit_logs where id='1d001001-0000-4000-8000-000000000101') as fixture_audit_absent,
  exists(select 1 from public.marketplace_settings where singleton and package_reconfirmation_days=30 and not inquiries_enabled) as settings_unchanged,
  (select count(*)=8 from public.retention_policies where retain_days is null and not purge_enabled and policy_note='') as retention_unchanged;
rollback;
