import {
  integer,
  jsonb,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { tenantColumns, tenantPolicy } from '../../../db/columns';
export const ops = pgSchema('ops');
export const outbox = ops
  .table(
    'outbox_events',
    {
      ...tenantColumns(),
      eventId: uuid('event_id').defaultRandom().notNull(),
      topic: text('topic').notNull(),
      payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
      publishedAt: timestamp('published_at', { withTimezone: true }),
    },
    (t) => [primaryKey({ columns: [t.companyId, t.eventId] }), tenantPolicy()],
  )
  .enableRLS();
export const inbox = ops
  .table(
    'inbox_events',
    {
      ...tenantColumns(),
      eventId: uuid('event_id').notNull(),
      consumer: text('consumer').notNull(),
    },
    (t) => [
      primaryKey({ columns: [t.companyId, t.eventId, t.consumer] }),
      tenantPolicy(),
    ],
  )
  .enableRLS();
export const deadLetters = ops
  .table(
    'dead_letter_jobs',
    {
      ...tenantColumns(),
      eventId: uuid('event_id').notNull(),
      attempts: integer('attempts').notNull(),
    },
    (t) => [primaryKey({ columns: [t.companyId, t.eventId] }), tenantPolicy()],
  )
  .enableRLS();
export const auditLogs = ops
  .table(
    'audit_logs',
    {
      ...tenantColumns(),
      id: uuid('id').defaultRandom().notNull(),
      action: text('action').notNull(),
      actorId: uuid('actor_id'),
    },
    (t) => [primaryKey({ columns: [t.companyId, t.id] }), tenantPolicy()],
  )
  .enableRLS();
