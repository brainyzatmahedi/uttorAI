# Decisions

## 001 Modular monolith, microservices-ready

Keep the eleven domains in a single NestJS application with explicit index exports. The worker runs a separate Nest application context using the same CoreModule. Dependency-cruiser checks imports at lint time to keep internals private and support future extraction.

## 002 P0 source and defaults

The initial workspace contained an empty AGENTS.md and no docs/SRS.md. The user authorized proceeding from P0 alone. Sections 13, 14 and 19 could not be compared for conflicts.

Use Node 24, pnpm 9.15.4, Vitest for apps and the Node test runner for the boundary regression. The bootstrap queue only acknowledges job IDs. No producers or domain logic are included. Use system as the log request ID outside a request and job IDs for job failures. Local Compose ports bind to loopback and Sentry defaults to off.
