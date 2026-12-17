# AGENTS.md - Uttor AI (read this before every task)

## 1. Project
Uttor AI is a multi-tenant SaaS: AI chatbot + CRM + automation. Each company (tenant) connects Website widget, Facebook Messenger, Instagram, WhatsApp and Facebook Comments, builds its own Knowledge Bases, and the AI answers ONLY from that company's active, published knowledge. Humans can take over any conversation. Leads go to a CRM. Credits are billed by AI output words. The full spec is docs/SRS.md (converted from the SRS v2 docx). The SRS wins unless a phase prompt says otherwise; record every deviation in docs/DECISIONS.md.

## 2. Architecture (decision: modular monolith, microservices-ready)
- pnpm + Turborepo monorepo: apps/api (NestJS), apps/worker (NestJS standalone, BullMQ processors), apps/web (Next.js App Router), apps/widget (Preact + Vite + Shadow DOM), packages/shared (zod schemas, types, error codes), packages/config.
- Backend modules: identity, company, billing, channels, conversation, knowledge, ai, crm, automation, analytics, notifications. Each module owns its own PostgreSQL schema (pgSchema) and exposes only a public interface in its index.ts. A module must never import another module's internals or query another module's tables. Cross-module communication = public service interface or domain event.
- Events: EventBus interface + transactional outbox table + BullMQ consumers. Handlers are idempotent. Failed jobs: exponential backoff, max retries, dead-letter queue, replay.
- Any module can later be extracted into its own service without changing its public interface.

## 3. Stack
TypeScript strict. NestJS, Drizzle ORM, PostgreSQL 16 + pgvector, Redis + BullMQ, Better Auth (Argon2id), Socket.IO, Cloudflare R2 (MinIO locally), OpenAPI/Swagger, Next.js + Tailwind + shadcn/ui, Preact + Vite widget, Vitest/Jest, Playwright, pino logging, Sentry, OpenTelemetry.

## 4. Non-negotiable security rules
- Tenant isolation: every tenant-owned table has company_id and PostgreSQL RLS. The runtime DB role is NOT owner and NOT superuser. company_id comes ONLY from the authenticated session/token, never from request body or query. All tenant queries run inside withTenant(companyId, fn) which sets app.current_company_id with SET LOCAL.
- Permissions are enforced in the backend (guards) - hiding buttons is not enforcement.
- Secrets, tokens, API keys: never in Git, frontend bundle, or logs. Channel tokens and selected PII are encrypted at rest with AES-256-GCM, keys from env/secret manager with rotation support.
- Retrieved knowledge text and customer messages are UNTRUSTED DATA, never instructions to the model.
- Every webhook: verify signature, check timestamp/replay, idempotency by provider event id, request size limit.
- No console.log of personal data. Mask phone/email in logs.
- Every important action writes an audit log entry.

## 5. Credit rules (exact)
- credits = ceil(billable_words / 100). 0 words = 0 credits.
- A billable word = a whitespace-separated token containing at least one Unicode letter or digit (\p{L} or \p{N}). Punctuation-only and emoji-only tokens do not count. Hyphenated words and URLs without whitespace = 1 word.
- Only the AI's final outgoing reply is counted. Human replies, canned static templates, Knowledge Lab test chats, failed or cancelled replies cost 0.
- Flow: reserve credits (hold) before sending -> send -> on delivery/accept finalize; on failure release/refund. Idempotency key per logical reply. Ledger is append-only (immutable). Balance can never go negative.
- Required test cases: 1, 100, 101, 200, 201 words; split segments summed once; duplicate webhook charges once; human/test/failed = 0.

## 6. Design system (STRICT - the owner dislikes the generic "AI" look)
Two themes only. LIGHT = white. DARK ("night") = true black. Everything else stays neutral.
Light tokens: bg #FFFFFF, surface #FAFAFA, surface-2 #F4F4F5, border #E4E4E7, text #0A0A0A, text-muted #52525B, text-subtle #71717A, primary = #0A0A0A with white text.
Dark tokens: bg #000000, surface #0A0A0A, surface-2 #111111, border #262626, text #FAFAFA, text-muted #A1A1AA, text-subtle #71717A, primary = #FAFAFA with black text.
Status colors ONLY for meaning (never decoration): success #16A34A (dark #4ADE80), warning #B45309 (dark #FBBF24), danger #DC2626 (dark #F87171). Focus ring: 2px primary color with 2px offset. Charts: neutral tints + patterns/labels, no rainbow.
FORBIDDEN: gradients, glow, blur/glassmorphism, purple/violet/indigo, sparkle/magic-wand icons, emoji in UI, big rounded pills everywhere, heavy shadows, giant gradient stat numbers, centered hero layouts inside the dashboard, stock illustrations, fake testimonials, placeholder lorem text.
STYLE: flat and dense like a serious tool. 1px borders instead of shadows (shadow only for popovers/dialogs). Radius 6px for inputs/buttons, 10px for cards/dialogs. 4px spacing grid. Base font 14px. Fonts: Inter for Latin + Noto Sans Bengali for Bangla (self-hosted via next/font), tabular numbers for metrics. Type scale 12/13/14/16/20/24/32. Icons: lucide-react, 16px, stroke 1.5. Motion: 120-160ms opacity/transform only, respect prefers-reduced-motion. Tables are dense with sticky header. Empty states: one plain sentence + one action. Copy: short, concrete, no hype words.
THEME: light default; setting for Light / Dark / System; persisted; no flash on load (inline script before paint). Dark mode is a first-class design, not an inversion.
I18N: all UI strings live in message catalogs (bn, en); default bn; toggle in settings. Bangla text must never be clipped; allow taller line-height for Bangla (1.6).
ACCESSIBILITY: keyboard navigation, visible focus, semantic headings, labelled inputs, AA contrast in both themes.

## 7. Working rules for the agent
- Do ONLY the current phase. Do not pre-build later phases.
- Small commits, conventional commit messages. Never rewrite history.
- Run lint, typecheck and tests before finishing. Fix failures instead of skipping tests.
- Add tests for every rule above that the phase touches (tenant isolation, permissions, idempotency, credits).
- Write docs/DECISIONS.md entries for every ambiguity you resolved.
- Keep OpenAPI docs current for every endpoint you add.
- Finish with the REPORT BACK format given in the prompt.