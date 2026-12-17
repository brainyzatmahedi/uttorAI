import { AsyncLocalStorage } from 'node:async_hooks';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import pino from 'pino';
import * as Sentry from '@sentry/node';
import { environment, dispatchKey } from '@uttorai/shared';
import { Redis } from 'ioredis';

const local: Record<string, string> = {};
config({
  path: resolve(__dirname, '../../../.env'),
  quiet: true,
  processEnv: local,
});
const parsed = environment.safeParse({ ...local, ...process.env });
export const requestContext = new AsyncLocalStorage<string>();
export const log = pino({
  base: null,
  mixin: () => ({ requestId: requestContext.getStore() ?? 'system' }),
});
if (!parsed.success) {
  log.fatal(
    { fields: parsed.error.issues.map((i) => i.path.join('.')) },
    'Invalid environment',
  );
  process.exit(1);
}
export const env = parsed.data;
export function workerKey() {
  return dispatchKey.parse(process.env.DISPATCH_KEY ?? local.DISPATCH_KEY);
}
if (env.SENTRY_ENABLED)
  Sentry.init({
    dsn: env.SENTRY_DSN,
    defaultIntegrations: false,
    sendDefaultPii: false,
  });

// Untrusted driver messages, stack traces and job payloads may contain credentials.
export function report(error: unknown, jobId?: string) {
  const code =
    error instanceof Error && 'code' in error ? error.code : undefined;
  const reason =
    typeof code === 'string' &&
    [
      'ECONNREFUSED',
      'ETIMEDOUT',
      'ECONNRESET',
      'ENOTFOUND',
      'EADDRINUSE',
    ].includes(code)
      ? code
      : 'OPERATION_FAILED';
  const requestId =
    jobId && /^\d{1,8}$/.test(jobId)
      ? 'job-' + jobId
      : (requestContext.getStore() ?? 'system');
  log.error({ requestId, reason }, 'Operation failed');
  if (env.SENTRY_ENABLED)
    Sentry.captureMessage(reason, { level: 'error', tags: { requestId } });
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
