# Decisions

## 001 Modular monolith, microservices-ready

Keep the eleven domains in a single NestJS application with explicit index exports. The worker runs a separate Nest application context using the same CoreModule. Dependency-cruiser checks imports at lint time to keep internals private and support future extraction.

## 002 P0 source and defaults

The initial workspace contained an empty AGENTS.md and no docs/SRS.md. The user authorized proceeding from P0 alone. Sections 13, 14 and 19 could not be compared for conflicts.

Use Node 24, pnpm 9.15.4, Vitest for apps and the Node test runner for the boundary regression. The bootstrap queue only acknowledges job IDs. No producers or domain logic are included. Use system as the log request ID outside a request and job IDs for job failures. Local Compose ports bind to loopback and Sentry defaults to off.

## 003 P0-FIX scope review

The restored AGENTS.md and SRS v2 were read in full. Entry 002 describes the original bootstrap only. These are the findings against P0 and AGENTS sections 2, 3, 4, 6 and 7.

| Area         | P0 finding                                                                                                                                                                                                  | Resolution                                                                                                                                                                                                                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Structure    | Four apps, two packages, eleven empty Nest domains and a standalone worker reusing CoreModule match P0. SRS 1, 13, 14, 18 and appendix B mandate independent services for MVP.                              | P0 and AGENTS 2 take precedence here. Retain the modular monolith, separate company and billing modules and public interfaces. Independent deployment, gateway, interservice auth and broker selection remain architecture decisions for owner review.                                          |
| Imports      | The source rule caught direct violations but only scanned apps and shared source. The API package exposed deep paths and the test covered only a side-effect import.                                        | Scan apps and packages, restrict package exports and compiled module imports, and test type-only and same-module access. Static checks cannot enforce database ownership or runtime-computed imports.                                                                                           |
| Tooling      | Nest test files were outside strict typechecking. Turbo did not explicitly track shared configuration. ESLint missed TypeScript module extensions. The restored source documents are externally maintained. | Include Nest tests in no-emit checks, extend ESLint and cache inputs, and preserve the formatting of the instruction file and converted SRS. Vitest, Playwright installation, Tailwind and shadcn configuration match bootstrap scope.                                                          |
| Credentials  | The example, Compose and shared defaults embedded reusable development passwords. The application used the Postgres bootstrap owner. Turbo forwarded all environment variables to every dev process.        | Generate random local secrets in an ignored file. Limit explicit forwarding to server tasks. Use a separate login without superuser or RLS bypass and reject unsafe roles in readiness. Initialization SQL runs only on new volumes. Never reset existing data automatically.                   |
| Diagnostics  | HTTP completion carried an ID, but nested logs lacked request context. Raw driver errors, validation failures and arbitrary job IDs could disclose data.                                                    | Propagate IDs through async context. Log field names and allowlisted error codes only. Limit job correlations to short numeric IDs. Use system outside requests. Opt-in Sentry receives sanitized reports only.                                                                                 |
| API contract | Both health endpoints lacked OpenAPI documentation.                                                                                                                                                         | Maintain the versioned contract in [openapi.yaml](openapi.yaml) without adding a public documentation endpoint.                                                                                                                                                                                 |
| Shells       | Widget mounted in the host DOM. Both shells hardcoded English. Web used incorrect foreground, browser typography and no dark palette or focus treatment.                                                    | Use Shadow DOM, Bengali defaults and bilingual catalogs, semantic web heading, self-hosted web fonts, neutral tokens, focus and Bengali line height. Widget uses a local font fallback. Theme persistence, system preference and language settings require the settings UI and stay outside P0. |
| Verification | P0 never observed healthy Compose services, a ready worker or successful connected readiness. No owner remote is configured.                                                                                | Retry locally and retain the PR smoke check. Hosted execution, branch controls, approvals and staging sign-off require the owner's environment.                                                                                                                                                 |

## 004 Larger requirements outside this patch

No tenant records, business endpoints, channel traffic, credits or domain jobs exist in P0. No cross-domain queries were found. This review does not certify tenant isolation. Drizzle schemas, separate ownership, RLS and tenant tests, Better Auth, permissions, encryption, audit history, webhooks, Socket.IO and R2 belong to their implementation phases. Keep the bootstrap job side-effect free. EventBus, outbox/inbox, durable retries, dead letters and replay need real event contracts. No NATS or RabbitMQ choice was made.

OpenTelemetry, alerts, production TLS, security hardening and scanning, backup and restore drills, deployment automation, architecture and data diagrams, incident runbooks, and the remaining SRS 19–20 handover and approval items are outstanding for the relevant workstreams. This review changes no MVP scope or commercial rules.

## 005 Local infrastructure verification

Docker Hub denied the original MinIO pull and Quay returned 401. Use the tested Bitnami legacy MinIO image pinned to its manifest digest for loopback development and ephemeral CI only. It is an older build. Keep production storage on the SRS path to R2 and replace the local image when a maintained distribution is available. The volume uses the writable Bitnami data directory.

On this Windows workstation the original Docker VMM engine stalled. With owner authorization Docker Desktop now uses WSL 2. The four Compose services became healthy. PostgreSQL reported the vector extension and a restricted runtime role. Both health probes returned 200 with matching log IDs and the worker connected. This resolves the local verification gap in entry 003.

## 006 P1 schema and tenant trust boundary

SRS 15 and 16.1 agree with P1. P1 specifies company ownership for companies and service flags. Each of the twelve domains has a PostgreSQL schema. Use reviewed SQL through the Drizzle migrator so roles, forced RLS and the security-definer function are explicit. Database foreign keys enforce company existence. Application modules access each other only via public interfaces. No HTTP routes were added.

The company UUID is the primary key of company.companies. The eight SA-02 services use one row per company and service. A missing or disabled row grants no service. Operations tables use company-scoped keys. The inbox is the sixth tenant table, keyed by company, event and consumer. Audit and inbox writes are append-only for app_user. The Drizzle journal and singleton dispatch-key digest are owner-only platform metadata with no tenant rows.

The runtime role cannot disable RLS, assume the owner role or see tenant rows without context. The parameterized set_config call with local=true has SET LOCAL lifetime. PostgreSQL permits a SQL client to set custom settings. RLS enforces the selected UUID and cannot authenticate that selection. Only trusted backend code may hold database credentials. Never expose arbitrary SQL or derive tenant identity from a request field. Session verification belongs to the authentication phase.

## 007 P1 delivery guarantees

The poller needs to discover work before entering a tenant transaction. A fixed-search-path security-definer function returns at most 100 pending company IDs after checking a high-entropy worker capability. The only app_owner read policy covers unpublished outbox rows. No payloads are returned. The worker locks up to 25 rows per tenant with SKIP LOCKED, enqueues signed ID references and marks them published only after BullMQ accepts them. Payloads remain in PostgreSQL.

Delivery is at least once. Queue IDs reduce duplicate enqueues. A unique inbox claim and the consumer's database writes commit or roll back together. This does not deduplicate external side effects. The P1 foundation consumer records receipt only. Use a distinct consumer name for each future handler. Five attempts with exponential backoff start at one second. Exhausted handler failures leave a dead-letter reference to the retained outbox event. Reprocessing uses the same event and consumer identity. No operator UI or business handlers are included.

The test harness uses a fresh template0 database per run, applies migrations twice and uses a separate random queue. The local cluster administrator creates and removes the test database. The migration role performs DDL and all isolation assertions use app_user. Integration checks run outside Turbo's test cache.
