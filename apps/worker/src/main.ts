import 'reflect-metadata';
import { CoreModule, closeDatabase, workerKey, report } from '@uttorai/api';
import { NestFactory } from '@nestjs/core';
import { startDelivery } from './delivery';

async function start() {
  const key = workerKey();
  const app = await NestFactory.createApplicationContext(CoreModule, {
    logger: false,
    abortOnError: false,
  });
  // The foundation consumer records receipt only. Domain handlers get distinct inbox keys.
  const stop = startDelivery(key, 'foundation', async () => {});
  async function shutdown() {
    await stop();
    await closeDatabase();
    await app.close();
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
start().catch((err) => {
  report(err);
  process.exitCode = 1;
});
