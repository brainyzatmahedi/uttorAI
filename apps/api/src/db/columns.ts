import { sql } from 'drizzle-orm';
import { pgPolicy, timestamp, uuid } from 'drizzle-orm/pg-core';

export function tenantColumns() {
  return {
    companyId: uuid('company_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  };
}
export function tenantPolicy() {
  const condition = sql`company_id = nullif(current_setting('app.current_company_id', true), '')::uuid`;
  return pgPolicy('tenant', {
    for: 'all',
    to: 'app_user',
    using: condition,
    withCheck: condition,
  });
}
