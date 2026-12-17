import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const secret = () => randomBytes(24).toString('hex');
if (!existsSync('.env')) {
  const contents = readFileSync('.env.example', 'utf8')
    .replaceAll('<runtime-password>', secret())
    .replaceAll('<owner-password>', secret())
    .replace('<dispatch-key>', secret())
    .replace('<admin-password>', secret())
    .replace('<storage-password>', secret());
  writeFileSync('.env', contents, { flag: 'wx', mode: 0o600 });
} else if (process.argv.includes('--upgrade-p0')) {
  const old = readFileSync('.env', 'utf8');
  if (
    !/^DATABASE_URL=postgresql:\/\/uttorai_runtime:[a-f0-9]{48}@127\.0\.0\.1:5432\/uttorai\s*$/m.test(
      old,
    ) ||
    /^(POSTGRES_OWNER_PASSWORD|MIGRATION_URL|DISPATCH_KEY)=/m.test(old)
  )
    throw Error(
      'Expected generated P0 configuration. See README for manual setup.',
    );
  const owner = secret();
  writeFileSync('.env.p0-backup', old, { flag: 'wx', mode: 0o600 });
  writeFileSync(
    '.env',
    old
      .replace('postgresql://uttorai_runtime:', 'postgresql://app_user:')
      .trimEnd() +
      '\nPOSTGRES_OWNER_PASSWORD=' +
      owner +
      '\nMIGRATION_URL=postgresql://app_owner:' +
      owner +
      '@127.0.0.1:5432/uttorai\nDISPATCH_KEY=' +
      secret() +
      '\n',
  );
}
