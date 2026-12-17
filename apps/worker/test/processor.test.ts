import { it, expect, vi } from 'vitest';
import { processor, sign } from '../src/processor';
it('rejects a changed tenant before looking up the event', async () => {
  const data = sign({ companyId: 'a', eventId: 'one' }, 'key');
  const handler = vi.fn();
  await expect(
    processor(
      'key',
      'test',
      handler,
    )({ data: { ...data, companyId: 'b' }, attemptsMade: 0, opts: {} }),
  ).rejects.toThrow('Invalid event signature');
  expect(handler).not.toHaveBeenCalled();
});
