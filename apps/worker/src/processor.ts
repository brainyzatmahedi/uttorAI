import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  consumeOnce,
  recordDeadLetter,
  type EventHandler,
  type EventRef,
} from '@uttorai/api';
import type { Job } from 'bullmq';

export type Delivery = EventRef & { signature: string };
export function sign(ref: EventRef, key: string): Delivery {
  const { eventId, companyId } = ref;
  const signature = createHmac('sha256', key)
    .update(JSON.stringify([companyId, eventId]))
    .digest('hex');
  return { companyId, eventId, signature };
}

export function processor(
  key: string,
  consumer: string,
  handler: EventHandler,
) {
  return async (job: Pick<Job<Delivery>, 'data' | 'attemptsMade' | 'opts'>) => {
    const ref = job.data;
    const signature = Buffer.from(ref.signature, 'hex');
    const expected = Buffer.from(sign(ref, key).signature, 'hex');
    if (
      signature.length !== expected.length ||
      !timingSafeEqual(signature, expected)
    )
      throw Error('Invalid event signature');
    try {
      return await consumeOnce(ref, consumer, handler);
    } catch (error) {
      const attempt = job.attemptsMade + 1;
      if (attempt >= (job.opts.attempts ?? 1))
        await recordDeadLetter(ref, attempt);
      throw error;
    }
  };
}
