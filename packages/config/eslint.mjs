import ts from 'typescript-eslint';
export default [
  {
    ignores: ['**/dist/**', '**/.next/**', '**/.turbo/**', '**/next-env.d.ts'],
  },
  ...ts.configs.recommended.map((rule) => ({
    ...rule,
    files: ['**/*.{ts,tsx}'],
  })),
];
