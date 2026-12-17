import { test, after } from 'node:test';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { Queue } from 'bullmq';
import {
  redis,
  workerKey,
  eventBus,
  closeDatabase,
  withTenant,
} from '@uttorai/api';
import { startDelivery } from '../src/delivery';
import { processor, sign } from '../src/processor';

after(closeDatabase);
test(
  'the real poller relays a committed event and BullMQ redelivery produces one effect',
  { timeout: 30000 },
  async () => {
    const id = randomUUID();
    const key = workerKey();
    const queueName = 'test-' + id;
    const connection = redis(true);
    const queue = new Queue(queueName, { connection });
    const ref = await withTenant(id, async (tx) => {
      await tx.execute(
        "INSERT INTO company.companies(company_id,name) VALUES (current_setting('app.current_company_id')::uuid,'test')",
      );
      return eventBus.publish(tx, { topic: 'fixture', payload: { value: 42 } });
    });
    const stop = startDelivery(
      key,
      'probe',
      async (tx, event) => {
        assert.equal(event.payload.value, 42);
        await tx.execute(
          "INSERT INTO ops.audit_logs(company_id,action) VALUES(current_setting('app.current_company_id')::uuid,'received')",
        );
      },
      queueName,
    );
    async function completed(jobId: string) {
      for (let tries = 0; tries < 100; tries++) {
        const job = await queue.getJob(jobId);
        if (await job?.isCompleted()) return job?.returnvalue;
        await delay(100);
      }
      throw Error('Job did not complete');
    }
    try {
      assert.equal(await completed(id + '-' + ref.eventId), true);
      await queue.add('dispatch', sign(ref, key), { jobId: 'second-delivery' });
      assert.equal(await completed('second-delivery'), false);
      await withTenant(id, async (tx) => {
        assert.equal(
          (await tx.execute('SELECT * FROM ops.audit_logs')).rowCount,
          1,
        );
        assert.equal(
          (await tx.execute('SELECT * FROM ops.inbox_events')).rowCount,
          1,
        );
        assert.equal(
          (
            await tx.execute(
              'SELECT * FROM ops.outbox_events WHERE published_at IS NOT NULL',
            )
          ).rowCount,
          1,
        );
      });
    } finally {
      await stop();
      await queue.obliterate({ force: true });
      await queue.close();
      connection.disconnect();
    }
  },
);

test('only exhausted attempts create a dead letter and a replay can succeed', async () => {
  const id = randomUUID();
  const ref = await withTenant(id, async (tx) => {
    await tx.execute(
      "INSERT INTO company.companies(company_id,name) VALUES (current_setting('app.current_company_id')::uuid,'test')",
    );
    return eventBus.publish(tx, { topic: 'failure', payload: {} });
  });
  const key = workerKey();
  const job = { data: sign(ref, key), attemptsMade: 0, opts: { attempts: 2 } };
  const fail = processor(key, 'failure-test', async () => {
    throw Error('retry');
  });
  const letters = () =>
    withTenant(id, (tx) =>
      tx.execute('SELECT attempts FROM ops.dead_letter_jobs'),
    );
  await assert.rejects(fail(job), /retry/);
  assert.equal((await letters()).rowCount, 0);
  job.attemptsMade++;
  await assert.rejects(fail(job), /retry/);
  assert.deepEqual((await letters()).rows, [{ attempts: 2 }]);
  assert.equal(await processor(key, 'failure-test', async () => {})(job), true);
});
