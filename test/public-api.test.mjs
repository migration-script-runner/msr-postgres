import assert from 'node:assert/strict';
import test from 'node:test';
import { adapterMetadata } from '@migration-script-runner/postgres';

test('package root exposes only PostgreSQL adapter metadata', () => {
  assert.deepEqual(adapterMetadata, {
    packageName: '@migration-script-runner/postgres',
    database: 'PostgreSQL',
    driver: 'pg'
  });
  assert.equal(Object.isFrozen(adapterMetadata), true);
});
