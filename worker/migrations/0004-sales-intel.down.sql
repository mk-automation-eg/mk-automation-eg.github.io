-- Undo 0004-sales-intel.sql. Turn SALES_INTEL off first. This deletes the team's summary corrections, notes, contact
-- attempts and the change log kept in these tables; requests, their stages and history are not touched. Export first:
--   npx wrangler d1 export mk-leads --remote --table=lead_intel --table=lead_activity --table=lead_audit --output=intel-backup.sql
DROP INDEX IF EXISTS lead_progress_next;
DROP INDEX IF EXISTS lead_progress_stage;
DROP TABLE IF EXISTS lead_audit;
DROP TABLE IF EXISTS lead_activity;
DROP TABLE IF EXISTS lead_intel;
DELETE FROM schema_migrations WHERE name = '0004-sales-intel';
