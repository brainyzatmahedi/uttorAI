const { readdirSync } = require('node:fs');
const root = 'apps/api/src/modules';
module.exports = {
  forbidden: readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map(({ name }) => {
      const path = '^' + root + '/' + name + '/';
      return {
        name: 'public-only-' + name,
        severity: 'error',
        from: { pathNot: path },
        to: { path, pathNot: path + 'index\\.ts$' },
      };
    }),
  options: {
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
    exclude: '(^|/)(dist|node_modules|\\.next|\\.turbo)/',
  },
};
