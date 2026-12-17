import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { parse } from 'dotenv';
import { readFileSync } from 'node:fs';
import { Client } from 'pg';
import { migrateDatabase } from '../src/db/migrate';
import { migrationEnvironment } from '@uttorai/shared';

async function run() {
  // Use only this checkout's loopback Compose cluster. Never accept an external test target.
  const local = parse(readFileSync(resolve(__dirname, '../../../.env')));
  const settings = migrationEnvironment.parse(local);
  const name = 'uttorai_test_' + randomBytes(10).toString('hex');
  const key = randomBytes(24).toString('hex');
  const owner = new URL(settings.MIGRATION_URL);
  const runtime = new URL(local.DATABASE_URL);
  for (const url of [owner, runtime]) {
    if (url.hostname !== '127.0.0.1' || url.port !== '5432' || url.search)
      throw Error('Local Compose URLs required');
    url.pathname = '/' + name;
  }
  const admin = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: local.POSTGRES_USER,
    password: local.POSTGRES_PASSWORD,
    database: 'postgres',
  });
  await admin.connect();
  try {
    await admin.query('CREATE DATABASE ' + name + ' TEMPLATE template0');
    try {
      await admin.query('GRANT CREATE ON DATABASE ' + name + ' TO app_owner');
      await migrateDatabase(owner.href, key);
      await migrateDatabase(owner.href, key);
      for (const [app, file] of [
        ['worker', 'delivery'],
        ['api', 'isolation'],
      ]) {
        execFileSync(
          process.execPath,
          ['--import', 'tsx', '--test', 'test/' + file + '.integration.ts'],
          {
            cwd: resolve(__dirname, '../../' + app),
            stdio: 'inherit',
            env: {
              ...process.env,
              DATABASE_URL: runtime.href,
              DISPATCH_KEY: key,
              REDIS_URL: 'redis://127.0.0.1:6379',
              SENTRY_ENABLED: 'false',
            },
          },
        );
      }
    } finally {
      await admin.query('DROP DATABASE ' + name + ' WITH (FORCE)');
    }
  } finally {
    await admin.end();
  }
}
run().catch((err) => {
  process.stderr.write(
    'Integration suite failed: ' +
      (err.cause?.code ?? err.code ?? 'see test output') +
      '\n',
  );
  process.exitCode = 1;
});
