import { assert, expect } from 'chai';
import nodeAssert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { it as test } from 'mocha';
import { PostgresConfig, PostgresHandler } from '../../src/index';
import { getPackageVersion } from '../../src/util/packageVersion';

const packageMetadata = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8'));

test('handler name follows the adapter naming convention', () => {
  const handler = Object.create(PostgresHandler.prototype);
  assert.equal(handler.getName(), 'MSR PostgreSQL Runner');
});

test('handler version follows package.json', () => {
  const handler = Object.create(PostgresHandler.prototype);
  assert.equal(handler.getVersion(), packageMetadata.version);
  assert.equal(getPackageVersion(), packageMetadata.version);
});

test('handler name and version accessors use package metadata', () => {
  const handler = Object.create(PostgresHandler.prototype);
  assert.equal(handler.getName(), 'MSR PostgreSQL Runner');
  assert.equal(handler.getVersion(), packageMetadata.version);
});

test('connection failures produce a generic error without exposing the endpoint or password', async () => {
  const config = new PostgresConfig();
  config.connection = {
    host: '127.0.0.1',
    port: 1,
    user: 'private-test-user',
    password: 'private-test-password',
    connectionTimeoutMillis: 100
  };

  await expect(PostgresHandler.getInstance(config)).to.be.rejectedWith(
    Error,
    'Unable to connect to PostgreSQL. Check the database endpoint and credentials.'
  );
});
