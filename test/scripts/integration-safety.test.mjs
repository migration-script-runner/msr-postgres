import assert from 'node:assert/strict';
import test from 'node:test';
import { assertSafeIntegrationTarget, integrationConnection } from '../integration/connection.mjs';
import { DEFAULT_POSTGRES_VERSION, POSTGRES_IMAGES, parsePostgresVersion } from '../integration/images.mjs';

test('integration connection is pinned to the disposable loopback test database', () => {
  assert.doesNotThrow(() => assertSafeIntegrationTarget(integrationConnection));
});

test('integration image selection accepts the best-effort 8.4 image and pinned PostgreSQL 15 through 19', () => {
  assert.equal(DEFAULT_POSTGRES_VERSION, '19');
  assert.deepEqual(Object.keys(POSTGRES_IMAGES), ['15', '16', '17', '18', '19', '8.4']);
  assert.equal(parsePostgresVersion('8.4'), '8.4');
  assert.match(POSTGRES_IMAGES['8.4'], /^postgres:8\.4@sha256:[a-f0-9]{64}$/);
  for (const major of [15, 16, 17, 18, 19]) {
    assert.equal(parsePostgresVersion(major), String(major));
    assert.match(POSTGRES_IMAGES[major], /^postgres:\d+\.\d+-alpine\d+\.\d+@sha256:[a-f0-9]{64}$/);
  }
});

test('integration image selection rejects unpinned or unsupported PostgreSQL versions', () => {
  for (const major of ['8', '8.0', '14', '20', 'not-a-version', '', undefined]) {
    assert.throws(
      () => parsePostgresVersion(major),
      TypeError,
      `Unsupported PostgreSQL test version: ${major}. Choose 8.4 (best-effort), 15, 16, 17, 18, or 19.`
    );
  }
});

test('integration safety guard rejects external endpoints, databases, credentials, and overrides', () => {
  const unsafeOverrides = [
    { host: 'production.example.com' },
    { port: 5432 },
    { database: 'production' },
    { user: 'production_user' },
    { password: 'production_secret' },
    { connectionString: 'postgres://production.example.com/production' },
    { hostaddr: '203.0.113.10' }
  ];

  for (const override of unsafeOverrides) {
    assert.throws(
      () => assertSafeIntegrationTarget({ ...integrationConnection, ...override }),
      TypeError,
      'Integration tests must use the fixed loopback-only PostgreSQL test target.'
    );
  }
});
