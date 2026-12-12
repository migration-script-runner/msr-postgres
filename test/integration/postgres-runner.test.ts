import { assert, expect } from 'chai';
import { randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { it as test } from 'mocha';
import { SilentLogger } from '@migration-script-runner/core';
import pg from 'pg';
import { PostgresConfig, PostgresRunner, quoteIdentifier } from '../../src/index';
import type { PostgresRunner as PostgresRunnerType } from '../../src/index';
const integrationHelpers = Promise.all([
  import('./connection.mjs'),
  import('./cleanup.mjs')
]);

const { Client } = pg;
const expectedPostgresVersion = process.env.MSR_EXPECTED_POSTGRES_VERSION ?? '19';

test('PostgresRunner applies migrations once, persists data and history, and is idempotent on rerun', async () => {
  const [{ assertSafeIntegrationTarget, integrationConnection }, { cleanupIntegrationResources }] = await integrationHelpers;
  assertSafeIntegrationTarget(integrationConnection);
  const admin = new Client(integrationConnection);
  const suffix = randomUUID().replaceAll('-', '');
  const schema = `msr_success_${suffix}`;
  const folder = await mkdtemp(join(tmpdir(), 'msr-postgres-success-'));
  let runner: PostgresRunnerType | undefined;
  let connected = false;
  let schemaCreated = false;

  try {
    await admin.connect();
    connected = true;
    const server = await admin.query('SELECT current_setting($1) AS version', ['server_version']);
    const versionParts = server.rows[0].version.split('.');
    const actualPostgresVersion = Number(versionParts[0]) < 10 ? versionParts.slice(0, 2).join('.') : versionParts[0];
    assert.equal(String(actualPostgresVersion), expectedPostgresVersion);
    await admin.query(`CREATE SCHEMA ${quoteIdentifier(schema)}`);
    schemaCreated = true;
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'V202612110004_create_inventory.up.sql'),
      `CREATE TABLE ${quoteIdentifier(schema)}.inventory (id INTEGER PRIMARY KEY, item TEXT NOT NULL); INSERT INTO ${quoteIdentifier(schema)}.inventory VALUES (1, 'adapter');`);
    await writeFile(join(folder, 'V202612110005_add_second_inventory_item.up.sql'),
      `INSERT INTO ${quoteIdentifier(schema)}.inventory VALUES (2, 'postgres');`);

    const config = new PostgresConfig();
    config.connection = { ...integrationConnection };
    config.schema = schema;
    config.folder = folder;
    config.tableName = 'schema_version';
    config.beforeMigrateName = null;
    runner = await PostgresRunner.getInstance({ config, logger: new SilentLogger() });

    const handler = runner.getHandler();
    assert.equal(await handler.db.checkConnection(), true, 'the runner should have a working PostgreSQL connection');

    const firstRun = await runner.up();
    assert.equal(firstRun.success, true);
    assert.deepEqual(firstRun.executed.map((migration) => migration.name), [
      'V202612110004_create_inventory.up.sql',
      'V202612110005_add_second_inventory_item.up.sql'
    ]);

    const inventory = await admin.query(`SELECT id, item FROM ${quoteIdentifier(schema)}.inventory ORDER BY id`);
    assert.deepEqual(inventory.rows, [{ id: 1, item: 'adapter' }, { id: 2, item: 'postgres' }]);

    const firstHistory = await admin.query(
      `SELECT timestamp::text AS timestamp, name, username, started_at, finished_at, result, checksum FROM ${quoteIdentifier(schema)}.schema_version ORDER BY timestamp`
    );
    assert.equal(firstHistory.rows.length, 2);
    assert.deepEqual(firstHistory.rows.map((row) => [row.timestamp, row.name]), [
      ['202612110004', 'V202612110004_create_inventory.up.sql'],
      ['202612110005', 'V202612110005_add_second_inventory_item.up.sql']
    ]);
    for (const row of firstHistory.rows) {
      assert.equal(typeof row.username, 'string');
      assert.ok(row.username.length > 0);
      assert.ok(row.started_at instanceof Date);
      assert.ok(row.finished_at instanceof Date);
      assert.ok(row.result === null || typeof row.result === 'string');
      assert.ok(row.checksum === null || typeof row.checksum === 'string');
    }

    const secondRun = await runner.up();
    assert.equal(secondRun.success, true);
    assert.equal(secondRun.executed.length, 0, 'a repeat run should execute no migrations');
    assert.equal(secondRun.migrated.length, 2, 'both migration files should be read from persisted history');

    const repeatedInventory = await admin.query(`SELECT id, item FROM ${quoteIdentifier(schema)}.inventory ORDER BY id`);
    const repeatedHistory = await admin.query(
      `SELECT timestamp::text AS timestamp, name, username, started_at, finished_at, result, checksum FROM ${quoteIdentifier(schema)}.schema_version ORDER BY timestamp`
    );
    assert.deepEqual(repeatedInventory.rows, inventory.rows, 'rerunning should not duplicate data');
    assert.deepEqual(repeatedHistory.rows, firstHistory.rows, 'rerunning should preserve history rows and metadata');
  } finally {
    await cleanupIntegrationResources({
      closeRunner: async () => { if (runner) await runner.close(); },
      dropSchema: async () => {
        if (connected && schemaCreated) await admin.query(`DROP SCHEMA IF EXISTS ${quoteIdentifier(schema)} CASCADE`);
      },
      closeAdmin: async () => { if (connected) await admin.end(); },
      removeFolder: async () => rm(folder, { recursive: true, force: true })
    });
  }
});

test('PostgresRunner applies successful migrations and rolls back only a failing migration', async () => {
  const [{ assertSafeIntegrationTarget, integrationConnection }, { cleanupIntegrationResources }] = await integrationHelpers;
  assertSafeIntegrationTarget(integrationConnection);
  const admin = new Client(integrationConnection);
  const suffix = randomUUID().replaceAll('-', '');
  const schema = `msr_runner_${suffix}`;
  const folder = await mkdtemp(join(tmpdir(), 'msr-postgres-issue7-'));
  let runner: PostgresRunnerType | undefined;
  let connected = false;
  let schemaCreated = false;

  try {
    await admin.connect();
    connected = true;
    const server = await admin.query('SELECT current_setting($1) AS version', ['server_version']);
    const versionParts = server.rows[0].version.split('.');
    const actualPostgresVersion = Number(versionParts[0]) < 10 ? versionParts.slice(0, 2).join('.') : versionParts[0];
    assert.equal(String(actualPostgresVersion), expectedPostgresVersion);
    await admin.query(`CREATE SCHEMA ${quoteIdentifier(schema)}`);
    schemaCreated = true;
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'V202612110001_create_fixture.up.sql'),
      `CREATE TABLE ${quoteIdentifier(schema)}.fixture (id INTEGER PRIMARY KEY, value TEXT NOT NULL); INSERT INTO ${quoteIdentifier(schema)}.fixture VALUES (1, 'committed');`);
    await writeFile(join(folder, 'V202612110002_fail_after_change.up.sql'),
      `CREATE TABLE ${quoteIdentifier(schema)}.rolled_back (id INTEGER); SELECT 1 / 0;`);

    const config = new PostgresConfig();
    config.connection = { ...integrationConnection };
    config.schema = schema;
    config.folder = folder;
    config.tableName = 'schema_version';
    config.beforeMigrateName = null;
    runner = await PostgresRunner.getInstance({ config, logger: new SilentLogger() });

    let result;
    let thrown;
    try {
      result = await runner.up();
    } catch (error) {
      thrown = error;
    }
    assert.ok(thrown || result?.success === false, 'the failing migration should make the run fail');

    const fixture = await admin.query(`SELECT id, value FROM ${quoteIdentifier(schema)}.fixture`);
    assert.deepEqual(fixture.rows, [{ id: 1, value: 'committed' }]);
    const failedTable = await admin.query('SELECT to_regclass($1) AS table_name', [`${quoteIdentifier(schema)}.${quoteIdentifier('rolled_back')}`]);
    assert.equal(failedTable.rows[0].table_name, null);
    const history = await admin.query(`SELECT timestamp::text AS timestamp, name FROM ${quoteIdentifier(schema)}.schema_version ORDER BY timestamp`);
    assert.deepEqual(history.rows, [{ timestamp: '202612110001', name: 'V202612110001_create_fixture.up.sql' }]);
  } finally {
    await cleanupIntegrationResources({
      closeRunner: async () => { if (runner) await runner.close(); },
      dropSchema: async () => {
        if (connected && schemaCreated) await admin.query(`DROP SCHEMA IF EXISTS ${quoteIdentifier(schema)} CASCADE`);
      },
      closeAdmin: async () => { if (connected) await admin.end(); },
      removeFolder: async () => rm(folder, { recursive: true, force: true }),
    });
  }
});

test('PostgreSQL CLI applies migrations using its connection string and schema flags', async () => {
  const [{ assertSafeIntegrationTarget, integrationConnection }, { cleanupIntegrationResources }] = await integrationHelpers;
  assertSafeIntegrationTarget(integrationConnection);
  const admin = new Client(integrationConnection);
  const suffix = randomUUID().replaceAll('-', '');
  const schema = `msr_cli_${suffix}`;
  const folder = await mkdtemp(join(tmpdir(), 'msr-postgres-cli-'));
  let connected = false;
  let schemaCreated = false;

  try {
    await admin.connect();
    connected = true;
    await admin.query(`CREATE SCHEMA ${quoteIdentifier(schema)}`);
    schemaCreated = true;
    await writeFile(join(folder, 'V202612110003_create_cli_fixture.up.sql'),
      `CREATE TABLE ${quoteIdentifier(schema)}.cli_fixture (id INTEGER PRIMARY KEY); INSERT INTO ${quoteIdentifier(schema)}.cli_fixture VALUES (3);`);

    const connectionString = new URL('postgres://localhost');
    connectionString.hostname = integrationConnection.host;
    connectionString.port = String(integrationConnection.port);
    connectionString.pathname = `/${integrationConnection.database}`;
    connectionString.username = integrationConnection.user;
    connectionString.password = integrationConnection.password;
    const result = spawnSync(process.execPath, [
      'dist/cli.js', 'migrate', '--folder', folder,
      '--connection-string', connectionString.toString(), '--schema', schema
    ], { encoding: 'utf8' });

    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Successfully executed 1 migration/);
    const fixture = await admin.query(`SELECT id FROM ${quoteIdentifier(schema)}.cli_fixture`);
    assert.deepEqual(fixture.rows, [{ id: 3 }]);
  } finally {
    await cleanupIntegrationResources({
      closeRunner: async () => {},
      dropSchema: async () => {
        if (connected && schemaCreated) await admin.query(`DROP SCHEMA IF EXISTS ${quoteIdentifier(schema)} CASCADE`);
      },
      closeAdmin: async () => { if (connected) await admin.end(); },
      removeFolder: async () => rm(folder, { recursive: true, force: true })
    });
  }
});
