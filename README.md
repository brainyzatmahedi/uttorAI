# Uttor AI

Use Node.js 24, pnpm 9.15.4 and Docker Compose v2 or later with Linux containers. From the repository root on a fresh checkout, run these five commands (PowerShell or POSIX shell).

```sh
cp .env.example .env
pnpm install
docker compose up -d --wait
docker compose ps
pnpm dev
```

Expect four healthy containers and a Worker ready log. Open [web](http://localhost:3000), [widget](http://localhost:5173), [liveness](http://localhost:3001/health/live) and [readiness](http://localhost:3001/health/ready). The API sets x-request-id and returns 503 from readiness if PostgreSQL or Redis is unavailable.

PostgreSQL uses port 5432, Redis 6379, MinIO 9000 with its [console](http://localhost:9001), and Mailpit 1025 with its [inbox](http://localhost:8025). Local example credentials are public development placeholders. Keep DATABASE_URL in sync with the Postgres settings. Enable Sentry only with SENTRY_ENABLED=true and a valid SENTRY_DSN.

Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for the PR checks. Import API modules through their index files. Use Ctrl+C then `docker compose down` to stop while retaining named volumes.
