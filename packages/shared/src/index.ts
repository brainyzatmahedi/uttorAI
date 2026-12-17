import { z } from 'zod';
export const DEFAULT_API_PORT = 3001;
export const ErrorCode = { Unavailable: 'DEPENDENCY_UNAVAILABLE' } as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
export const environment = z
  .object({
    API_PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(DEFAULT_API_PORT),
    DATABASE_URL: z
      .url({ protocol: /^postgres(ql)?$/ })
      .refine((v) => Boolean(URL.parse(v)?.hostname && URL.parse(v)?.username)),
    REDIS_URL: z
      .url({ protocol: /^redis(s)?$/ })
      .default('redis://127.0.0.1:6379'),
    SENTRY_ENABLED: z
      .enum(['true', 'false'])
      .default('false')
      .transform((v) => v === 'true'),
    SENTRY_DSN: z.union([z.httpUrl(), z.literal('')]).optional(),
    POSTGRES_USER: z.string().min(1).optional(),

    POSTGRES_DB: z.string().min(1).optional(),
    MINIO_ROOT_USER: z.string().min(3).optional(),
  })
  .refine(
    (v) =>
      URL.parse(v.DATABASE_URL)?.username === 'app_user' &&
      v.POSTGRES_USER !== 'app_user',
    { path: ['DATABASE_URL'], message: 'Use a runtime role' },
  )
  .refine((v) => !v.SENTRY_ENABLED || v.SENTRY_DSN, {
    path: ['SENTRY_DSN'],
    message: 'SENTRY_DSN required when enabled',
  });
export type Environment = z.infer<typeof environment>;

export const dispatchKey = z.string().regex(/^[a-f0-9]{48}$/);
export const migrationEnvironment = z.object({
  MIGRATION_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((v) => URL.parse(v)?.username === 'app_owner'),
  DISPATCH_KEY: dispatchKey,
  POSTGRES_OWNER_PASSWORD: z.string().min(1).optional(),
  POSTGRES_PASSWORD: z.string().min(1).optional(),
  POSTGRES_RUNTIME_PASSWORD: z.string().min(1).optional(),
  MINIO_ROOT_PASSWORD: z.string().min(8).optional(),
});
