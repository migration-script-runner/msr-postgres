import { assert, expect } from 'chai';
import { createRequire } from 'node:module';
import { it as test } from 'mocha';
import * as postgresApi from '../../src/index';

const packageRequire = createRequire(__filename);
const packageMetadata = packageRequire('@migration-script-runner/postgres/package.json');

test('package JSON subpath export resolves package metadata', () => {
  assert.equal(packageMetadata.name, '@migration-script-runner/postgres');
  assert.equal(packageMetadata.version, '1.0.0');
});

test('public package entrypoint exposes every supported runtime export', () => {
  assert.equal(postgresApi.PostgresConfig.name, 'PostgresConfig');
  assert.equal(postgresApi.PostgresDatabase.name, 'PostgresDatabase');
  assert.equal(postgresApi.PostgresHandler.name, 'PostgresHandler');
  assert.equal(postgresApi.PostgresMigrationRecords.name, 'PostgresMigrationRecords');
  assert.equal(postgresApi.PostgresSchemaVersion.name, 'PostgresSchemaVersion');
  assert.equal(postgresApi.PostgresRunner.name, 'PostgresRunner');
  assert.equal(typeof postgresApi.createPostgresCLI, 'function');
  assert.equal(typeof postgresApi.quoteIdentifier, 'function');
});
