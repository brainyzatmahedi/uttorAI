import { boolean, pgSchema, primaryKey, text } from 'drizzle-orm/pg-core';
import { tenantColumns, tenantPolicy } from '../../../db/columns';
export const company = pgSchema('company');
export const service = company.enum('service', [
  'website_chat',
  'messenger',
  'instagram',
  'whatsapp',
  'facebook_comment',
  'crm',
  'automation',
  'analytics',
]);
export const companies = company
  .table(
    'companies',
    { ...tenantColumns(), name: text('name').notNull() },
    (t) => [primaryKey({ columns: [t.companyId] }), tenantPolicy()],
  )
  .enableRLS();
export const companyServices = company
  .table(
    'company_services',
    {
      ...tenantColumns(),
      service: service('service').notNull(),
      enabled: boolean('enabled').default(false).notNull(),
    },
    (t) => [primaryKey({ columns: [t.companyId, t.service] }), tenantPolicy()],
  )
  .enableRLS();
