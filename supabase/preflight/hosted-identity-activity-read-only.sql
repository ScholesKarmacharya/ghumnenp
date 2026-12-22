-- Ghumne enyfguwoqhcprqeuhain only; bounded activity counts, never query text.
-- A zero count is a dated observation, not a barrier against future traffic.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select pg_catalog.jsonb_build_object(
  'context',pg_catalog.jsonb_build_object('database',pg_catalog.current_database(),
    'current_user',current_user,'server_version',pg_catalog.current_setting('server_version'),
    'transaction_read_only',pg_catalog.current_setting('transaction_read_only')),
  'other_active_or_unknown_clients',(select pg_catalog.count(*) from pg_catalog.pg_stat_activity
    where datname=pg_catalog.current_database() and pid<>pg_catalog.pg_backend_pid() and backend_type='client backend'
      and (state is null or state='active' or xact_start is not null)),
  'limits','Require an owner-confirmed quiet window and recheck immediately before execution. No cancellation, locks, test or write is performed. This observation cannot promise zero shared-database impact.'
) as identity_activity_snapshot;
rollback;
