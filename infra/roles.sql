-- Local cluster administrator only. Re-run with psql for an existing P0 volume.
\set ON_ERROR_STOP on
\getenv runtime_password POSTGRES_RUNTIME_PASSWORD
\getenv owner_password POSTGRES_OWNER_PASSWORD
BEGIN;
SELECT 'CREATE ROLE app_owner' WHERE NOT EXISTS
  (SELECT FROM pg_roles WHERE rolname='app_owner') \gexec
SELECT 'CREATE ROLE app_user' WHERE NOT EXISTS
  (SELECT FROM pg_roles WHERE rolname='app_user') \gexec
ALTER ROLE app_owner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS NOREPLICATION PASSWORD :'owner_password';
ALTER ROLE app_user LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS NOREPLICATION PASSWORD :'runtime_password';
SELECT 'ALTER ROLE uttorai_runtime NOLOGIN' WHERE EXISTS
  (SELECT FROM pg_roles WHERE rolname='uttorai_runtime') \gexec
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CREATE ON DATABASE :"DBNAME" TO app_owner;
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_auth_members WHERE member = 'app_user'::regrole)
     OR pg_has_role('app_user', (SELECT datdba FROM pg_database WHERE datname=current_database()), 'MEMBER')
  THEN RAISE EXCEPTION 'app_user must not own the database or belong to other roles';
  END IF;
END $$;
COMMIT;
