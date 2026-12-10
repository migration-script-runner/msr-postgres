import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import pg from 'pg';
import { assertSafeIntegrationTarget, integrationConnection } from './connection.mjs';
import { parsePostgresMajor } from './images.mjs';

const { Client } = pg;
const expectedPostgresMajor = parsePostgresMajor(process.env.MSR_EXPECTED_POSTGRES_MAJOR ?? '19');

test('connects to the disposable PostgreSQL service and isolates a fixture schema', async () => {
  assertSafeIntegrationTarget(integrationConnection);

  const client = new Client(integrationConnection);
  const schemaName = `msr_it_${randomUUID().replaceAll('-', '')}`;
  let connected = false;
  let schemaCreated = false;

  try {
    await client.connect();
    connected = true;

    const identity = await client.query(
      'SELECT current_database() AS database, current_user AS username, current_setting(\'server_version\') AS version, current_setting(\'server_version_num\') AS version_num'
    );
    assert.equal(identity.rows[0].database, 'msr_integration_test');
    assert.equal(identity.rows[0].username, 'msr_integration_test');
    const actualPostgresMajor = Math.trunc(Number(identity.rows[0].version_num) / 10000);
    assert.equal(actualPostgresMajor, expectedPostgresMajor);

    await client.query(`CREATE SCHEMA "${schemaName}"`);
    schemaCreated = true;
    await client.query(`CREATE TABLE "${schemaName}".fixture (id integer PRIMARY KEY, value text NOT NULL)`);
    await client.query(`INSERT INTO "${schemaName}".fixture (id, value) VALUES ($1, $2)`, [1, 'isolated fixture']);

    const fixture = await client.query(`SELECT id, value FROM "${schemaName}".fixture`);
    assert.deepEqual(fixture.rows, [{ id: 1, value: 'isolated fixture' }]);
  } finally {
    if (connected) {
      try {
        if (schemaCreated) {
          await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
        }
      } finally {
        await client.end();
      }
    }
  }
});
