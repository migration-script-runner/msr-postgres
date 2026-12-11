import assert from 'node:assert/strict';
import test from 'node:test';
import { PostgresConfig, PostgresHandler } from '../dist/index.js';

test('connection failures produce a generic error without exposing the endpoint or password', async () => {
  const config = new PostgresConfig();
  config.connection = {
    host: '127.0.0.1',
    port: 1,
    user: 'private-test-user',
    password: 'private-test-password',
    connectionTimeoutMillis: 100
  };

  await assert.rejects(
    PostgresHandler.getInstance(config),
    (error) => error instanceof Error
      && error.message === 'Unable to connect to PostgreSQL. Check the database endpoint and credentials.'
      && !error.message.includes('private-test-password')
      && !error.message.includes('private-test-user')
  );
});
