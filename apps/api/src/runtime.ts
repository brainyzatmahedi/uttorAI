import { resolve } from 'node:path';
import { config } from 'dotenv';
import pino from 'pino';
import * as Sentry from '@sentry/node';
import { environment } from '@uttorai/shared';
import { Redis } from 'ioredis';
config({ path: resolve(__dirname, '../../../.env'), quiet: true });
export const env = environment.parse(process.env);
if (env.SENTRY_ENABLED) Sentry.init({ dsn: env.SENTRY_DSN });
export const log = pino({
  base: null,
  mixin: (_, __, logger) =>
    logger.bindings().requestId ? {} : { requestId: 'system' },
});
export function report(error: unknown, requestId: string = 'system') {
  log.child({ requestId }).error({ err: error }, 'Operation failed');
  if (env.SENTRY_ENABLED)
    Sentry.captureException(error, { tags: { requestId } });
}
export function redis(worker = false) {
  const client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: worker ? null : 1,
    enableOfflineQueue: worker,
    commandTimeout: worker ? undefined : 2000,
  });
  client.on('error', (err) => report(err));
  return client;
}
