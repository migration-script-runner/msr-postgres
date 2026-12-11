import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanupIntegrationResources } from '../integration/cleanup.mjs';

test('integration cleanup attempts every resource cleanup after runner close fails', async () => {
  const attempted = [];

  await assert.rejects(
    cleanupIntegrationResources({
      closeRunner: async () => { attempted.push('runner'); throw new Error('runner close failed'); },
      dropSchema: async () => { attempted.push('schema'); },
      closeAdmin: async () => { attempted.push('admin'); },
      removeFolder: async () => { attempted.push('folder'); },
    }),
    /runner close failed/,
  );

  assert.deepEqual(attempted, ['runner', 'schema', 'admin', 'folder']);
});

test('integration cleanup aggregates failures after attempting every step', async () => {
  const attempted = [];

  await assert.rejects(
    cleanupIntegrationResources({
      closeRunner: async () => { attempted.push('runner'); throw new Error('runner close failed'); },
      dropSchema: async () => { attempted.push('schema'); throw new Error('schema drop failed'); },
      closeAdmin: async () => { attempted.push('admin'); },
      removeFolder: async () => { attempted.push('folder'); },
    }),
    (error) => error instanceof AggregateError
      && error.errors.map((item) => item.message).join(',') === 'runner close failed,schema drop failed',
  );

  assert.deepEqual(attempted, ['runner', 'schema', 'admin', 'folder']);
});
