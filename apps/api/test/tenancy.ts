import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { sql, type SQL } from 'drizzle-orm';
import { withTenant } from '../src/db/tenant';

export function isPermissionDenied(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  return cause instanceof Error && 'code' in cause && cause.code === '42501';
}

export async function createTwoTenants() {
  const a = randomUUID(),
    b = randomUUID();
  for (const id of [a, b]) {
    await withTenant(id, async (tx) => {
      await tx.execute(
        sql`INSERT INTO company.companies(company_id,name) VALUES (${id},'fixture')`,
      );
    });
  }
  return { a, b };
}

// Supply a valid insert for this table, including any prerequisite keys.
// Only SQLSTATE 42501 counts as an RLS rejection, never a constraint or syntax error.
export async function assertCrossTenantDenied(
  { a, b }: { a: string; b: string },
  table: string,
  insert: (id: string) => SQL,
  immutable = false,
) {
  const [schema, name] = table.split('.');
  const relation = sql`${sql.identifier(schema)}.${sql.identifier(name)}`;
  const exec = (id: string, statement: SQL) =>
    withTenant(id, (tx) => tx.execute(statement));
  if (table !== 'company.companies') {
    for (const id of [a, b]) await exec(id, insert(id));
  }
  for (const [own, other] of [
    [a, b],
    [b, a],
  ]) {
    const visible = await exec(own, sql`SELECT company_id FROM ${relation}`);
    assert.ok(visible.rows.length > 0);
    assert.ok(visible.rows.every((row) => row.company_id === own));
    const actions = [
      sql`UPDATE ${relation} SET updated_at=now() WHERE company_id=${other}`,
      sql`DELETE FROM ${relation} WHERE company_id=${other}`,
    ];
    for (const action of actions) {
      if (immutable)
        await assert.rejects(exec(own, action), isPermissionDenied);
      else assert.equal((await exec(own, action)).rowCount, 0);
    }
    await assert.rejects(exec(own, insert(other)), isPermissionDenied);
    await assert.rejects(
      exec(
        own,
        sql`UPDATE ${relation} SET company_id=${other} WHERE company_id=${own}`,
      ),
      isPermissionDenied,
    );
  }
}
