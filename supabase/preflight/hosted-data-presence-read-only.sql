-- READ ONLY: exact Ghumne development SQL Editor, after catalog inspection.
-- Requires auth.users, storage.objects and storage.buckets to exist as trusted tables.
-- Run the complete file. These booleans contain no identity/contact/object contents.
-- Existing application relations in public/private are already a migration STOP.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
-- One result row preserves all three findings in SQL Editor.
select exists(select 1 from auth.users limit 1) as auth_users_present,
  exists(select 1 from storage.objects limit 1) as storage_objects_present,
  exists(select 1 from storage.buckets limit 1) as storage_buckets_present;
-- False means no visible row at this snapshot only, under the trusted SQL Editor role.
-- It does not classify the project as disposable or rule out data in other schemas.
rollback;
