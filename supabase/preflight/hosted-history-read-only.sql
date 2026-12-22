-- READ ONLY. Run only when hosted-read-only.sql reports migration_history_exists=true.
-- Exact Ghumne development SQL Editor only. No history creation or repair.
begin read only;
set local search_path = pg_catalog;
set local statement_timeout = '15s';
set local lock_timeout = '3s';
select count(*) as migration_history_rows from supabase_migrations.schema_migrations;
-- Do not retrieve stored SQL statements; an older history schema may lack name.
select h.version,to_jsonb(h)->>'name' as migration_name
from supabase_migrations.schema_migrations h order by h.version limit 100;
rollback;
