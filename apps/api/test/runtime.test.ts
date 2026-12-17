import { it, expect, vi } from 'vitest';
import { environment } from '@uttorai/shared';
import { report, log, requestContext } from '../src/runtime';
it('requires a database URL and a DSN when monitoring is enabled', () => {
  expect(environment.safeParse({}).success).toBe(false);
  const local = { DATABASE_URL: 'postgresql://app_user@localhost/db' };
  expect(environment.parse(local).SENTRY_ENABLED).toBe(false);
  expect(
    environment.safeParse({ ...local, SENTRY_ENABLED: 'true' }).success,
  ).toBe(false);
  expect(
    environment.safeParse({ ...local, POSTGRES_USER: 'app_user' }).success,
  ).toBe(false);
});
it('keeps the request ID without logging raw error or custom job data', async () => {
  const spy = vi.spyOn(log, 'error').mockImplementation(() => {});
  try {
    await requestContext.run('probe', async () => {
      await Promise.resolve();
      report(new Error('secret@example.org'), 'secret@example.org');
    });
    expect(spy).toHaveBeenCalledWith(
      { requestId: 'probe', reason: 'OPERATION_FAILED' },
      'Operation failed',
    );
  } finally {
    spy.mockRestore();
  }
});
