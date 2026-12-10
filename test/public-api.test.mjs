import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const packageMetadata = require('@migration-script-runner/postgres/package.json');

test('package JSON subpath export resolves package metadata', () => {
  assert.equal(packageMetadata.name, '@migration-script-runner/postgres');
  assert.equal(packageMetadata.version, '1.0.0');
});
