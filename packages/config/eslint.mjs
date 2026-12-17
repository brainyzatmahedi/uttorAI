import ts from 'typescript-eslint';
export default [
  {
    ignores: ['**/dist/**', '**/.next/**', '**/.turbo/**', '**/next-env.d.ts'],
  },
  ...ts.configs.recommended.map((rule) => ({
    ...rule,
    files: ['**/*.{ts,tsx,mts,cts}'],
  })),
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)dist/modules/|^@uttorai/api/',
              message: 'Use source module indexes or the API package root.',
            },
          ],
        },
      ],
    },
  },
];
