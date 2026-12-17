import 'reflect-metadata';
import { CoreModule, log, redis, report } from '@uttorai/api';
import { NestFactory } from '@nestjs/core';
import { Worker } from 'bullmq';
import { processJob } from './processor';
async function start() {
  const app = await NestFactory.createApplicationContext(CoreModule, {
    logger: false,
    abortOnError: false,
  });
  const connection = redis(true);
  const worker = new Worker('bootstrap', processJob, { connection });
  worker.on('error', (err) => report(err));
  worker.on('failed', (job, err) => report(err, job?.id));
  worker.on('ready', () => log.info('Worker ready'));
  async function shutdown() {
    await worker.close();
    connection.disconnect();
    await app.close();
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
start().catch((err) => {
  report(err);
  process.exitCode = 1;
});
