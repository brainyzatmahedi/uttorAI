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
      () => this.db.query('SELECT 1'),
      () => this.cache.ping(),
    );
  }
  async onModuleDestroy() {
    this.cache.disconnect();
    await this.db.end();
  }
}
