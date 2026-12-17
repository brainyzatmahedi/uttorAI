import {
  dispatchPending,
  redis,
  report,
  log,
  type EventHandler,
} from '@uttorai/api';
import { Queue, Worker } from 'bullmq';
import { processor, sign, type Delivery } from './processor';

export function startDelivery(
  key: string,
  consumer: string,
  handler: EventHandler,
  queueName = 'domain-events',
) {
  const connection = redis(true);
  const producer = redis();
  const queue = new Queue<Delivery>(queueName, { connection: producer });
  const worker = new Worker<Delivery>(
    queueName,
    processor(key, consumer, handler),
    { connection },
  );
  worker.on('error', (err) => report(err));
  queue.on('error', (err) => report(err));
  worker.on('failed', (job, err) => report(err, job?.id));
  worker.on('ready', () => log.info('Worker ready'));
  let stopping = false;
  let timer: ReturnType<typeof setTimeout>;
  let running: Promise<void>;
  function poll() {
    running = dispatchPending(key, async (ref) => {
      await queue.add('dispatch', sign(ref, key), {
        jobId: ref.companyId + '-' + ref.eventId,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 1000,
      });
    })
      .catch((err) => report(err))
      .finally(() => {
        if (!stopping) timer = setTimeout(poll, 1000);
      });
  }
  producer.once('ready', () => {
    if (!stopping) poll();
  });
  return async () => {
    stopping = true;
    clearTimeout(timer);
    await running;
    await Promise.all([worker.close(), queue.close()]);
    connection.disconnect();
    producer.disconnect();
  };
}
