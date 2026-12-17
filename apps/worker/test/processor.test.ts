import { it, expect } from 'vitest';
import { processJob } from '../src/processor';
it('acknowledges a bootstrap job', async () => {
  expect(await processJob({ id: '1' })).toEqual({ jobId: '1' });
});
