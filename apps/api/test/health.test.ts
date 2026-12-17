import { expect, it } from 'vitest';
import { readiness } from '../src/health';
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
