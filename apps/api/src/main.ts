import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { env, log, report, requestContext } from './runtime';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { CoreModule } from './index';
import { HealthController } from './health';
@Module({ imports: [CoreModule], controllers: [HealthController] })
class ApiModule {}
async function start() {
  const app = await NestFactory.create(ApiModule, {
    logger: false,
    abortOnError: false,
  });
  app.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const requestId = randomUUID();
    res.setHeader('x-request-id', requestId);
    res.once('finish', () =>
      log.info(
        { requestId, method: req.method, status: res.statusCode },
        'Request finished',
      ),
    );
    requestContext.run(requestId, next);
  });
  app.enableShutdownHooks();
  await app.listen(env.API_PORT);
  log.info({ port: env.API_PORT }, 'API listening');
}
start().catch((err) => {
  report(err);
  process.exitCode = 1;
});
