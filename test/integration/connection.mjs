export const integrationConnection = Object.freeze({
  host: '127.0.0.1',
  port: 55432,
  database: 'msr_integration_test',
  user: 'msr_integration_test',
  password: 'msr_integration_test_only',
  ssl: false,
  connectionTimeoutMillis: 3000
});

const allowedKeys = new Set(Object.keys(integrationConnection));

/**
 * Refuse any integration connection that differs from the disposable local service.
 * @param {Record<string, unknown>} config - PostgreSQL client settings to validate.
 * @returns {void}
 * @throws {TypeError} When a setting could redirect tests away from the local test database.
 */
export function assertSafeIntegrationTarget(config) {
  const keys = Object.keys(config);
  const hasOnlyExpectedKeys = keys.length === allowedKeys.size && keys.every((key) => allowedKeys.has(key));
  const matchesExpectedValues = [...allowedKeys].every((key) => config[key] === integrationConnection[key]);

  if (!hasOnlyExpectedKeys || !matchesExpectedValues) {
    throw new TypeError('Integration tests must use the fixed loopback-only PostgreSQL test target.');
  }
}
