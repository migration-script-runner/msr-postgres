import assert from 'node:assert/strict';
import test from 'node:test';
import { IsolationLevel } from '@migration-script-runner/core';
import { PostgresDatabase } from '../dist/database/PostgresDatabase.js';

async function databaseWithPool(pool) {
  const database = new PostgresDatabase({});
  await database.close();
  Object.defineProperty(database, 'pool', { value: pool });
  Object.defineProperty(database, 'ended', { value: false, writable: true });
  return database;
}

function createPool({ query = async () => ({ rows: [] }), connect, end = async () => {} } = {}) {
  return { query, connect, end };
}

function createClient({ query = async () => ({ rows: [] }), release = () => {} } = {}) {
  return { query, release };
}

test('database query methods use the pool or active transaction and bind values', async () => {
  const calls = [];
  const client = createClient({ query: async (...args) => { calls.push(['client', ...args]); return { rows: ['transaction'] }; } });
  const pool = createPool({
    query: async (...args) => { calls.push(['pool', ...args]); return { rows: ['pool'], rowCount: 1 }; },
    connect: async () => client
  });
  const database = await databaseWithPool(pool);

  assert.equal(await database.checkConnection(), true);
  assert.deepEqual(await database.query('SELECT pool'), ['pool']);
  assert.deepEqual((await database.queryWithValues('SELECT $1', [1])).rows, ['pool']);
  await database.beginTransaction();
  assert.deepEqual(await database.query('SELECT transaction'), ['transaction']);
  await database.queryWithValues('SELECT $1', [2]);
  await database.rollback();
  assert.deepEqual(calls, [
    ['pool', 'SELECT 1'],
    ['pool', 'SELECT pool'],
    ['pool', 'SELECT $1', [1]],
    ['client', 'BEGIN'],
    ['client', 'SELECT transaction'],
    ['client', 'SELECT $1', [2]],
    ['client', 'ROLLBACK']
  ]);
});

test('database returns false when its connectivity check fails', async () => {
  const database = await databaseWithPool(createPool({ query: async () => { throw new Error('offline'); } }));
  assert.equal(await database.checkConnection(), false);
});

test('database applies isolation to one transaction and rejects invalid or nested starts', async () => {
  const queries = [];
  const client = createClient({ query: async (sql) => { queries.push(sql); return { rows: [] }; } });
  const database = await databaseWithPool(createPool({ connect: async () => client }));

  await assert.rejects(database.setIsolationLevel('NOT A POSTGRES ISOLATION LEVEL'), { name: 'TypeError' });
  await database.setIsolationLevel(IsolationLevel.REPEATABLE_READ);
  await database.beginTransaction();
  assert.deepEqual(queries, ['BEGIN', `SET TRANSACTION ISOLATION LEVEL ${IsolationLevel.REPEATABLE_READ}`]);
  await assert.rejects(database.beginTransaction(), { message: 'A PostgreSQL migration transaction is already active on this runner.' });
  await database.rollback();
  await database.beginTransaction();
  assert.deepEqual(queries.slice(-1), ['BEGIN']);
  await database.rollback();
});

test('database releases clients when transaction startup fails with an Error or non-Error value', async () => {
  for (const failure of [new Error('begin failed'), 'begin failed']) {
    let released;
    const client = createClient({
      query: async () => { throw failure; },
      release: (error) => { released = error; }
    });
    const database = await databaseWithPool(createPool({ connect: async () => client }));

    await assert.rejects(database.beginTransaction(), (error) => error === failure);
    assert.equal(released, failure instanceof Error ? failure : true);
  }
});

test('database commit rejects without an active transaction and releases after success', async () => {
  let released = 0;
  const client = createClient({ release: () => { released += 1; } });
  const database = await databaseWithPool(createPool({ connect: async () => client }));

  await assert.rejects(database.commit(), { message: 'No PostgreSQL migration transaction is active.' });
  await database.beginTransaction();
  await database.commit();
  assert.equal(released, 1);
  await assert.rejects(database.commit(), { message: 'No PostgreSQL migration transaction is active.' });
});

test('database commit releases a failed client and preserves both Error and non-Error failures', async () => {
  for (const failure of [new Error('commit failed'), 'commit failed']) {
    let released;
    const client = createClient({
      query: async (sql) => { if (sql === 'COMMIT') throw failure; return { rows: [] }; },
      release: (error) => { released = error; }
    });
    const database = await databaseWithPool(createPool({ connect: async () => client }));

    await database.beginTransaction();
    await assert.rejects(database.commit(), (error) => error === failure);
    assert.equal(released, failure instanceof Error ? failure : true);
    await assert.rejects(database.commit(), { message: 'No PostgreSQL migration transaction is active.' });
  }
});

test('database rollback is a no-op without a transaction and releases a successful rollback', async () => {
  let released = 0;
  const client = createClient({ release: () => { released += 1; } });
  const database = await databaseWithPool(createPool({ connect: async () => client }));

  await database.rollback();
  assert.equal(released, 0);
  await database.beginTransaction();
  await database.rollback();
  assert.equal(released, 1);
  await database.rollback();
  assert.equal(released, 1);
});

test('database rollback releases a failed client and preserves both Error and non-Error failures', async () => {
  for (const failure of [new Error('rollback failed'), 'rollback failed']) {
    let released;
    const client = createClient({
      query: async (sql) => { if (sql === 'ROLLBACK') throw failure; return { rows: [] }; },
      release: (error) => { released = error; }
    });
    const database = await databaseWithPool(createPool({ connect: async () => client }));

    await database.beginTransaction();
    await assert.rejects(database.rollback(), (error) => error === failure);
    assert.equal(released, failure instanceof Error ? failure : true);
  }
});

test('database close rolls back before ending the pool and remains idempotent', async () => {
  const calls = [];
  const client = createClient({ query: async (sql) => { calls.push(sql); return { rows: [] }; }, release: () => calls.push('release') });
  const pool = createPool({ connect: async () => client, end: async () => calls.push('end') });
  const database = await databaseWithPool(pool);

  await database.beginTransaction();
  await database.close();
  await database.close();
  assert.deepEqual(calls, ['BEGIN', 'ROLLBACK', 'release', 'end']);
});

test('database close ends the pool even when rollback fails', async () => {
  const failure = new Error('rollback failed');
  let ended = false;
  const client = createClient({ query: async (sql) => { if (sql === 'ROLLBACK') throw failure; return { rows: [] }; } });
  const database = await databaseWithPool(createPool({
    connect: async () => client,
    end: async () => { ended = true; }
  }));

  await database.beginTransaction();
  await assert.rejects(database.close(), (error) => error === failure);
  assert.equal(ended, true);
});
