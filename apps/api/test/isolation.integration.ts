import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { Pool } from 'pg';
import { sql, type SQL } from 'drizzle-orm';
import { env } from '../src/runtime';
import {
  createTenantRunner,
  withTenant,
  closeDatabase,
  pendingTenants,
} from '../src/db/tenant';
import { eventBus, consumeOnce } from '../src/modules/ops';
import {
  isPermissionDenied,
  createTwoTenants,
  assertCrossTenantDenied,
} from './tenancy';

const raw = new Pool({ connectionString: env.DATABASE_URL, max: 1 });
after(async () => {
  await raw.end();
  await closeDatabase();
});
const fixtures: Record<string, (id: string) => SQL> = {
  'company.companies': (id) =>
    sql`INSERT INTO company.companies(company_id,name) VALUES (${id},'company')`,
  'company.company_services': (id) =>
    sql`INSERT INTO company.company_services(company_id,service) VALUES (${id},'crm')`,
  'ops.outbox_events': (id) =>
    sql`INSERT INTO ops.outbox_events(company_id,topic,payload) VALUES (${id},'test','{}')`,
  'ops.inbox_events': (id) =>
    sql`INSERT INTO ops.inbox_events(company_id,event_id,consumer) VALUES (${id},gen_random_uuid(),'test')`,
  'ops.dead_letter_jobs': (id) =>
    sql`INSERT INTO ops.dead_letter_jobs(company_id,event_id,attempts) VALUES (${id},gen_random_uuid(),5)`,
  'ops.audit_logs': (id) =>
    sql`INSERT INTO ops.audit_logs(company_id,action) VALUES (${id},'test')`,
};

test('all domain tables have forced RLS, correct ownership and isolation fixtures', async () => {
  const result =
    await raw.query(`SELECT n.nspname||'.'||c.relname AS name, c.relrowsecurity AND c.relforcerowsecurity AS forced,
 c.relowner::regrole::text AS owner FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE c.relkind in ('r','p') AND n.nspname NOT IN ('pg_catalog','information_schema','drizzle') AND n.nspname NOT LIKE 'pg_%'`);
  assert.deepEqual(
    result.rows.map((r) => r.name).sort(),
    Object.keys(fixtures).sort(),
  );
  for (const row of result.rows) {
    assert.equal(row.owner, 'app_owner');
    assert.equal(row.forced, true);
  }
});
for (const [table, insert] of Object.entries(fixtures)) {
  test(
    table + ' denies foreign CRUD, reassignment and missing context',
    async () => {
      const tenants = await createTwoTenants();
      await assertCrossTenantDenied(
        tenants,
        table,
        insert,
        ['ops.audit_logs', 'ops.inbox_events'].includes(table),
      );
      assert.equal((await raw.query('SELECT * FROM ' + table)).rowCount, 0);
      await assert.rejects(
        raw.query('INSERT INTO ' + table + ' DEFAULT VALUES'),
        { code: '42501' },
      );
    },
  );
}
test('runtime cannot assume owner, disable RLS, truncate or discover pending tenants', async () => {
  const role = await raw.query(
    'SELECT current_user,rolsuper,rolbypassrls,rolcreaterole FROM pg_roles WHERE rolname=current_user',
  );
  assert.deepEqual(role.rows, [
    {
      current_user: 'app_user',
      rolsuper: false,
      rolbypassrls: false,
      rolcreaterole: false,
    },
  ]);
  for (const statement of [
    'SET ROLE app_owner',
    'ALTER TABLE company.companies DISABLE ROW LEVEL SECURITY',
    'TRUNCATE ops.audit_logs',
    'SELECT * FROM drizzle.dispatch_auth',
  ]) {
    await assert.rejects(raw.query(statement), { code: '42501' });
  }
  await raw.query('SET row_security=off');
  try {
    await assert.rejects(raw.query('SELECT * FROM company.companies'), {
      code: '42501',
    });
  } finally {
    await raw.query('RESET row_security');
  }
  assert.deepEqual(await pendingTenants('invalid'), []);
});
test('audit log cannot be edited or deleted even by the same tenant', async () => {
  const { a } = await createTwoTenants();
  await withTenant(a, (tx) => tx.execute(fixtures['ops.audit_logs'](a)));
  for (const statement of [
    'UPDATE ops.audit_logs SET action=action',
    'DELETE FROM ops.audit_logs',
  ]) {
    await assert.rejects(
      withTenant(a, (tx) => tx.execute(statement)),
      isPermissionDenied,
    );
  }
});
test('publish rolls back with application writes and a failed inbox handler can retry', async () => {
  const { a } = await createTwoTenants();
  const event = { topic: 'test', payload: { example: true } };
  await assert.rejects(
    withTenant(a, async (tx) => {
      await tx.execute(fixtures['company.company_services'](a));
      await eventBus.publish(tx, event);
      throw Error('abort');
    }),
    /abort/,
  );
  const ref = await withTenant(a, async (tx) => {
    assert.equal(
      (await tx.execute('SELECT * FROM ops.outbox_events')).rowCount,
      0,
    );
    assert.equal(
      (await tx.execute('SELECT * FROM company.company_services')).rowCount,
      0,
    );
    return eventBus.publish(tx, event);
  });
  await assert.rejects(
    consumeOnce(ref, 'retry', async (tx) => {
      await tx.execute(fixtures['ops.audit_logs'](a));
      throw Error('retry');
    }),
    /retry/,
  );
  const process = () =>
    consumeOnce(ref, 'retry', async (tx) => {
      await tx.execute(fixtures['ops.audit_logs'](a));
    });
  assert.deepEqual((await Promise.all([process(), process()])).sort(), [
    false,
    true,
  ]);
  assert.equal(
    await withTenant(
      a,
      async (tx) => (await tx.execute('SELECT * FROM ops.audit_logs')).rowCount,
    ),
    1,
  );
});

test('the same backend loses tenant context after commit and rollback', async () => {
  const { a } = await createTwoTenants();
  const run = createTenantRunner(raw);
  const pid = (await raw.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
  for (const abort of [false, true]) {
    const operation = run(a, async (tx) => {
      const result = await tx.execute(
        'SELECT pg_backend_pid() AS pid,company_id FROM company.companies',
      );
      assert.deepEqual(result.rows, [{ pid, company_id: a }]);
      if (abort) throw Error('rollback');
    });
    if (abort) await assert.rejects(operation, /rollback/);
    else await operation;
    const result = await raw.query(
      'SELECT pg_backend_pid() AS pid,(SELECT count(*)::int FROM company.companies) AS count',
    );
    assert.deepEqual(result.rows, [{ pid, count: 0 }]);
  }
});
