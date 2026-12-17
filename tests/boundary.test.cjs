const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('company can use identity public exports but not its internals', async () => {
  const { cruise } = await import('dependency-cruiser');
  const folder = fs.mkdtempSync('apps/api/src/modules/company/internal/check-');
  try {
    const source = folder + '/probe.ts';
    const config = require('../.dependency-cruiser.cjs');
    async function violations(path, prefix = 'import ') {
      fs.writeFileSync(source, prefix + "'" + path + "'");
      const { output } = await cruise([source], {
        ...config.options,
        validate: true,
        ruleSet: config,
        outputType: 'json',
      });
      return JSON.parse(output).summary.violations.map((v) => v.rule.name);
    }
    assert.deepEqual(await violations('../../../identity'), []);
    assert.deepEqual(
      await violations('../../../identity/internal/identity.module'),
      ['public-only-identity'],
    );
    assert.deepEqual(
      await violations(
        '../../../identity/internal/identity.module',
        'import type {IdentityModule} from ',
      ),
      ['public-only-identity'],
    );
    assert.deepEqual(await violations('../company.module'), []);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});
