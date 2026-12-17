import { vi } from 'vitest';
vi.stubEnv('DATABASE_URL', 'postgresql://app_user@localhost/test');
vi.stubEnv('SENTRY_ENABLED', 'false');
vi.mock('dotenv', () => ({ config: () => ({}) }));
