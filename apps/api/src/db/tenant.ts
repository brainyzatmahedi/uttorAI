import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env, report } from '../runtime';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});
pool.on('error', (err) => report(err));
export const withTenant = createTenantRunner(pool);
export type TenantTransaction = Parameters<
  Parameters<ReturnType<typeof drizzle>['transaction']>[0]
>[0] & { readonly companyId: string };

export function createTenantRunner(connection: Pool) {
  const db = drizzle(connection);
  return async function withTenant<T>(
    companyId: string,
    fn: (tx: TenantTransaction) => Promise<T>,
  ): Promise<T> {
    if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(companyId))
      throw Error('Invalid company ID');
    return db.transaction(async (tx) => {
      // Parameterized equivalent of SET LOCAL. PostgreSQL discards it on commit and rollback.
      await tx.execute(
        sql`select set_config('app.current_company_id', ${companyId}, true)`,
      );
      return fn(Object.assign(tx, { companyId }));
    });
  };
}
// Only the dispatch process can discover pending tenants. No event data crosses this boundary.
export async function pendingTenants(key: string) {
  const result = await pool.query<{ id: string }>(
    'select ops.pending_tenants($1) as id',
    [key],
  );
  return result.rows.map((row) => row.id);
}
export const closeDatabase = () => pool.end();
