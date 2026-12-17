import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';
import { ErrorCode } from '@uttorai/shared';
import { env, redis, report } from './runtime';
export async function readiness(
  db: () => Promise<unknown>,
  cache: () => Promise<string>,
) {
  try {
    const [, reply] = await Promise.all([db(), cache()]);
    if (reply === 'PONG') return { status: 'ok' };
  } catch {
    /* Return the same public error for either dependency. */
  }
  throw new ServiceUnavailableException(ErrorCode.Unavailable);
}
export async function checkDatabase(db: {
  query: (sql: string) => Promise<{ rowCount: number | null }>;
}) {
  const result = await db.query(`
 SELECT 1 FROM pg_roles r JOIN pg_database d ON d.datname=current_database()
 WHERE r.rolname=current_user AND current_user='app_user' AND NOT r.rolsuper AND NOT r.rolbypassrls
 AND NOT pg_has_role(d.datdba,'MEMBER')
 `);
  if (result.rowCount !== 1) throw new Error('Unsafe database role');
}
@Controller('health')
export class HealthController {
  private db = new Pool({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 2000,
    query_timeout: 2000,
  });
  private cache = redis();
  constructor() {
    this.db.on('error', (err) => report(err));
  }
  @Get('live') live() {
    return { status: 'ok' };
  }
  @Get('ready') ready() {
    return readiness(
      () => checkDatabase(this.db),
      () => this.cache.ping(),
    );
  }
  async onModuleDestroy() {
    this.cache.disconnect();
    await this.db.end();
  }
}
