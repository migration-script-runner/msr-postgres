import assert from 'node:assert/strict';
import test from 'node:test';
import { assertSafeIntegrationTarget, integrationConnection } from './integration/connection.mjs';

test('integration connection is pinned to the disposable loopback test database', () => {
  assert.doesNotThrow(() => assertSafeIntegrationTarget(integrationConnection));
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
