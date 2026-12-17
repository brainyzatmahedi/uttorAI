import { vi } from 'vitest';
vi.stubEnv('DATABASE_URL', 'postgresql://uttorai_runtime@localhost/test');
vi.stubEnv('SENTRY_ENABLED', 'false');
vi.mock('dotenv', () => ({ config: () => ({}) }));
