# Uttor AI

Use Node.js 24, pnpm 9.15.4 and Docker Compose v2 or later with Linux containers. From the repository root on a fresh checkout, run these five commands (PowerShell or POSIX shell).

```sh
pnpm install
pnpm env:init
docker compose up -d --wait
pnpm db:migrate
pnpm dev
```

Expect four healthy containers and a Worker ready log. Open [web](http://localhost:3000), [widget](http://localhost:5173), [liveness](http://localhost:3001/health/live) and [readiness](http://localhost:3001/health/ready). The API sets x-request-id and returns 503 from readiness if PostgreSQL or Redis is unavailable.

PostgreSQL uses port 5432, Redis 6379, MinIO 9000 with its [console](http://localhost:9001), and Mailpit 1025 with its [inbox](http://localhost:8025). Run `pnpm env:init` to generate random local passwords once. Existing .env files are preserved. Enable Sentry only with SENTRY_ENABLED=true and a valid SENTRY_DSN.

Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for the PR checks. Import API modules through their index files. Use Ctrl+C then `docker compose down` to stop while retaining named volumes.

See the [health API contract](docs/openapi.yaml) and [architecture decisions](docs/DECISIONS.md). The digest-pinned legacy MinIO image is for local development and disposable CI only.

## Roles and migrations

On a new volume the Compose bootstrap administrator runs [roles.sql](infra/roles.sql) and enables pgvector. Only the administrator provisions roles. The application uses two logins.

| Login     | Connection    | Grants                                                                                                                                              |
| --------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| app_owner | MIGRATION_URL | Database CREATE and schema/table ownership for migrations. No superuser, role creation or BYPASSRLS.                                                |
| app_user  | DATABASE_URL  | Runtime access to company and ops under forced RLS. No ownership, role memberships or BYPASSRLS. Audit and inbox rows allow SELECT and INSERT only. |

Use the generated URL-safe passwords, with POSTGRES_OWNER_PASSWORD matching MIGRATION_URL and POSTGRES_RUNTIME_PASSWORD matching DATABASE_URL. Keep the local administrator and migration credentials out of deployed application environments. Supply DISPATCH_KEY to the migration and worker processes. This random 48-character hex key authenticates pending-tenant discovery and queue references. Keep it stable while jobs are outstanding.

Run `pnpm db:migrate` after pulling new migrations. The Drizzle migrator applies [versioned SQL](apps/api/migrations) as app_owner. Add a new migration and journal entry for each change. Never edit an applied migration. The schema definitions live under each module's internal directory. Use tenantColumns() and tenantPolicy() from [columns.ts](apps/api/src/db/columns.ts), enable and force RLS in SQL, and grant only needed operations.

### One-time upgrade from the generated P0 environment

Stop any old application processes. Skip this section for a new checkout or an already migrated P1 database.

```sh
pnpm install
node infra/init-env.mjs --upgrade-p0
docker compose up -d --wait
pnpm db:roles
pnpm db:migrate
```

The upgrade backs up the generated P0 file as .env.p0-backup and preserves the existing volume. For a customized environment, manually add the new values in .env.example and replace the runtime username with app_user before restarting Compose. The local role script updates both passwords and disables login for the former uttorai_runtime role. Run it only on the dedicated development cluster.

## Tenant access and verification

Pass only a trusted session company UUID to `withTenant(companyId, async tx => ...)`. Use that transaction for every tenant query and for `eventBus.publish(tx, { topic, payload })`. Only return after all work has been awaited. No authentication or tenant selection HTTP endpoint exists in P1.

With Compose healthy, run `pnpm test:db` for the database and queue suite or `pnpm test` for all checks. Integration tests require the generated local .env and loopback ports 5432 and 6379. They create and migrate a randomly named database, run as app_user, then remove only that database and the dedicated test queue. Add future tenant tables to the fixture map in [isolation.integration.ts](apps/api/test/isolation.integration.ts) using [createTwoTenants and assertCrossTenantDenied](apps/api/test/tenancy.ts). Missing table coverage fails CI.
