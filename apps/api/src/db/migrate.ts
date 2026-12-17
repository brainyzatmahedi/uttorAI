import { resolve } from 'node:path';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { config } from 'dotenv';
import { migrationEnvironment } from '@uttorai/shared';

export async function migrateDatabase(url: string, key: string) {
  const pool = new Pool({ connectionString: url, max: 1 });
  try {
    const role = await pool.query('SELECT current_user');
    if (role.rows[0].current_user !== 'app_owner')
      throw Error('Expected app_owner');
    await migrate(drizzle(pool), {
      migrationsFolder: resolve(__dirname, '../../migrations'),
    });
    await pool.query(
      `INSERT INTO drizzle.dispatch_auth(key_hash) VALUES (sha256(convert_to($1,'UTF8')))
  ON CONFLICT(singleton) DO UPDATE SET key_hash=excluded.key_hash`,
      [key],
    );
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  config({ path: resolve(__dirname, '../../../../.env'), quiet: true });
  const settings = migrationEnvironment.safeParse(process.env);
  if (!settings.success) throw Error('Invalid migration settings');
  migrateDatabase(
    settings.data.MIGRATION_URL,
    settings.data.DISPATCH_KEY,
  ).catch((err) => {
    process.stderr.write(
      'Migration failed: ' +
        (err.cause?.code ?? err.code ?? 'check owner and configuration') +
        '\n',
    );
    process.exitCode = 1;
  });
}
