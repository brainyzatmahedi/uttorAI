import { execFileSync } from 'node:child_process';
execFileSync(
  'docker',
  [
    'compose',
    'exec',
    '-T',
    'postgres',
    'sh',
    '-c',
    'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /docker-entrypoint-initdb.d/roles.sql',
  ],
  { stdio: 'inherit' },
);
