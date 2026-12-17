import { expect, it, vi } from 'vitest';
import { readiness, checkDatabase } from '../src/health';
it('requires both dependencies', async () => {
  const ok = async () => 'PONG';
  expect(await readiness(ok, ok)).toEqual({ status: 'ok' });
  await expect(
    readiness(async () => {
      throw Error();
    }, ok),
  ).rejects.toMatchObject({ status: 503 });
  await expect(readiness(ok, async () => 'bad')).rejects.toMatchObject({
    status: 503,
  });
});

it('refuses privileged connections even if PostgreSQL responds', async () => {
  const query = vi.fn(async () => ({ rowCount: 0 }));
  await expect(checkDatabase({ query })).rejects.toThrow(
    'Unsafe database role',
  );
  expect(query).toHaveBeenCalledWith(
    expect.stringMatching(/rolsuper.*rolbypassrls[\s\S]*pg_has_role/),
  );
});
