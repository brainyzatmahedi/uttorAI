import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
if (!existsSync('.env')) {
  const secret = () => randomBytes(24).toString('hex');
  const contents = readFileSync('.env.example', 'utf8')
    .replaceAll('<runtime-password>', secret())
    .replace('<admin-password>', secret())
    .replace('<storage-password>', secret());
  writeFileSync('.env', contents, { flag: 'wx', mode: 0o600 });
}
