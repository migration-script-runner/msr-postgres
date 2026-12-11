import { assert } from 'chai';
import nodeAssert from 'node:assert/strict';
import { it as test } from 'mocha';
import type { QueryResult, QueryResultRow } from 'pg';
import type { PostgresDatabase } from '../../src/database/PostgresDatabase';
import { PostgresMigrationRecords } from '../../src/schema/PostgresMigrationRecords';
import { PostgresSchemaVersion } from '../../src/schema/PostgresSchemaVersion';

type QueryRows = Record<string, unknown>;
type DatabaseStub = Pick<PostgresDatabase, 'query' | 'queryWithValues'>;

function databaseStub(options: {
  queryWithValues?: (sql: string, values?: readonly unknown[]) => Promise<{ rows: QueryRows[] }>;
  query?: (sql: string) => Promise<unknown>;
} = {}): PostgresDatabase {
  const query = options.query ?? (async () => undefined);
  const queryWithValues = async <Row extends QueryResultRow>(sql: string, values?: readonly unknown[]) => {
    const result = options.queryWithValues ? await options.queryWithValues(sql, values) : { rows: [] };
    return {
      command: 'SELECT', rowCount: result.rows.length, oid: 0, fields: [], rows: result.rows as Row[]
    } satisfies QueryResult<Row>;
  };
  const database: DatabaseStub = { query, queryWithValues };
  return database as PostgresDatabase;
}

test('migration records map history metadata and preserve nullable result fields', async () => {
  const startedAt = new Date('2026-12-11T10:00:00.000Z');
  const finishedAt = new Date('2026-12-11T10:00:02.000Z');
  const database = databaseStub({
    queryWithValues: async () => ({ rows: [{
      timestamp: '202612110001',
      name: 'V202612110001_create_users.up.sql',
      username: 'migration-user',
      started_at: startedAt,
      finished_at: finishedAt,
      result: null,
      checksum: null
    }] })
  });
  const records = new PostgresMigrationRecords(database, '"public"."schema_version"');

  const [migration] = await records.getAllExecuted();
  assert.equal(migration.name, 'V202612110001_create_users.up.sql');
  assert.equal(migration.timestamp, 202612110001);
  assert.equal(migration.username, 'migration-user');
  assert.equal(migration.startedAt, startedAt.getTime());
  assert.equal(migration.finishedAt, finishedAt.getTime());
  assert.equal(migration.result, undefined);
  assert.equal(migration.checksum, undefined);
});

test('migration records use provided values and operating-system user fallback when saving', async () => {
  const calls: Array<[string, readonly unknown[] | undefined]> = [];
  const database = databaseStub({
    queryWithValues: async (sql, values) => { calls.push([sql, values]); return { rows: [] }; }
  });
  const records = new PostgresMigrationRecords(database, '"public"."schema_version"');

  await records.save({
    timestamp: 202612110001,
    name: 'V202612110001_create_users.up.sql',
    username: 'provided-user',
    startedAt: 100,
    finishedAt: 200,
    result: 'ok',
    checksum: 'sha256:abc'
  });
  await records.save({
    timestamp: 202612110002,
    name: 'V202612110002_add_index.up.sql',
    username: '',
    startedAt: 300,
    finishedAt: 400
  });

  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], 'INSERT INTO "public"."schema_version" (timestamp, name, username, started_at, finished_at, result, checksum) VALUES ($1, $2, $3, $4, $5, $6, $7)');
  const firstValues = calls[0][1] as readonly unknown[];
  const fallbackValues = calls[1][1] as readonly unknown[];
  assert.deepEqual(firstValues, [202612110001, 'V202612110001_create_users.up.sql', 'provided-user', new Date(100), new Date(200), 'ok', 'sha256:abc']);
  assert.equal(typeof fallbackValues[2], 'string');
  assert.ok(String(fallbackValues[2]).length > 0);
  assert.deepEqual(fallbackValues.slice(5), [null, null]);
});

test('migration records return empty history, remove by timestamp, and propagate database errors', async () => {
  const statements: Array<string | [string, readonly unknown[] | undefined]> = [];
  const database = databaseStub({
    queryWithValues: async (sql, values) => { statements.push([sql, values]); return { rows: [] }; }
  });
  const records = new PostgresMigrationRecords(database, '"public"."schema_version"');

  assert.deepEqual(await records.getAllExecuted(), []);
  await records.remove(202612110001);
  assert.deepEqual(statements[1], ['DELETE FROM "public"."schema_version" WHERE timestamp = $1', [202612110001]]);

  const failure = new Error('history query failed');
  const brokenRecords = new PostgresMigrationRecords(databaseStub({ queryWithValues: async () => { throw failure; } }), 'table');
  await nodeAssert.rejects(brokenRecords.getAllExecuted(), (error) => error === failure);
});

test('schema history checks existence, creates once, validates columns and exposes records', async () => {
  const statements: string[] = [];
  let tableExists = false;
  const columns = [
    ['timestamp', 'bigint', 'NO'], ['name', 'text', 'NO'], ['username', 'text', 'NO'],
    ['started_at', 'timestamp with time zone', 'NO'], ['finished_at', 'timestamp with time zone', 'NO'],
    ['result', 'text', 'YES'], ['checksum', 'text', 'YES']
  ].map(([column_name, data_type, is_nullable]) => ({ column_name, data_type, is_nullable }));
  const database = databaseStub({
    query: async (sql) => { statements.push(sql); tableExists = true; return { rows: [] }; },
    queryWithValues: async (sql) => {
      statements.push(sql);
      if (sql.startsWith('SELECT to_regclass')) return { rows: [{ exists: tableExists }] };
      if (sql.includes('information_schema.columns')) return { rows: columns };
      if (sql.includes('table_constraints')) return { rows: [{ column_name: 'timestamp' }] };
      return { rows: [] };
    }
  });
  const history = new PostgresSchemaVersion(database, 'public');

  assert.equal(await history.isInitialized('schema_version'), false);
  assert.equal(await history.createTable('schema_version'), true);
  assert.equal(await history.createTable('schema_version'), false);
  assert.equal(await history.validateTable('schema_version'), true);
  assert.ok(history.migrationRecords instanceof PostgresMigrationRecords);
  assert.ok(statements.some((sql) => sql.startsWith('CREATE TABLE IF NOT EXISTS "public"."schema_version"')));
});

test('schema history reports an absent current schema and absent history rows safely', async () => {
  const noSchema = new PostgresSchemaVersion(databaseStub({
    queryWithValues: async () => ({ rows: [{}] })
  }));
  await nodeAssert.rejects(noSchema.isInitialized('schema_version'), { message: 'PostgreSQL current_schema() returned no schema.' });

  const noRows = new PostgresSchemaVersion(databaseStub({
    queryWithValues: async () => ({ rows: [] })
  }), 'public');
  assert.equal(await noRows.isInitialized('schema_version'), false);
});

test('schema history returns false for an existing table or invalid columns and quotes names safely', async () => {
  let createdTable = false;
  const existing = new PostgresSchemaVersion(databaseStub({
    query: async () => { createdTable = true; return { rows: [] }; },
    queryWithValues: async (sql) => {
      if (sql.startsWith('SELECT to_regclass')) return { rows: [{ exists: true }] };
      if (sql.includes('information_schema.columns')) return { rows: [] };
      return { rows: [] };
    }
  }), 'public"odd');

  assert.equal(await existing.createTable('schema_version'), false);
  assert.equal(createdTable, true);
  assert.equal(await existing.validateTable('schema_version'), false);

  const invalid = new PostgresSchemaVersion(databaseStub(), 'public');
  await nodeAssert.rejects(invalid.isInitialized(''), { name: 'TypeError' });
});
