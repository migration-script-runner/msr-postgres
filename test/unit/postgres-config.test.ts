import { assert, expect } from 'chai';
import { it as test } from 'mocha';
import { BackupMode, RollbackStrategy, TransactionMode } from '@migration-script-runner/core';
import { PostgresConfig } from '../../src/index';
import { quoteIdentifier } from '../../src/index';

test('PostgresConfig selects the supported transactional defaults without backup or locking', () => {
  const config = new PostgresConfig();
  assert.equal(config.transaction.mode, TransactionMode.PER_MIGRATION);
  assert.equal(config.transaction.retries, 1);
  assert.equal(config.locking.enabled, false);
  assert.equal(config.rollbackStrategy, RollbackStrategy.NONE);
  assert.equal(config.backupMode, BackupMode.MANUAL);
  assert.doesNotThrow(() => config.validateAdapterOptions());
});

test('PostgresConfig rejects unsupported Core modes and capabilities', () => {
  const config = new PostgresConfig();
  config.locking.enabled = true;
  assert.throws(() => config.validateAdapterOptions(), Error, 'PostgreSQL migration locking is not implemented by this adapter yet.');

  config.locking.enabled = false;
  config.transaction.retries = 2;
  assert.throws(() => config.validateAdapterOptions(), RangeError, 'PostgreSQL migration retries must be set to 1.');

  config.transaction.retries = 1;
  config.backupMode = BackupMode.FULL;
  assert.throws(() => config.validateAdapterOptions(), Error, 'PostgreSQL backup and restore are not implemented by this adapter.');
});

test('PostgresConfig rejects batch transactions and each unsupported backup capability', () => {
  const config = new PostgresConfig();
  config.transaction.mode = TransactionMode.PER_BATCH;
  assert.throws(() => config.validateAdapterOptions(), Error, 'PostgreSQL supports only PER_MIGRATION transaction mode.');

  config.transaction.mode = TransactionMode.PER_MIGRATION;
  config.rollbackStrategy = RollbackStrategy.DOWN;
  assert.throws(() => config.validateAdapterOptions(), Error, 'PostgreSQL backup and restore are not implemented by this adapter.');

  config.rollbackStrategy = RollbackStrategy.NONE;
  config.backupMode = BackupMode.FULL;
  assert.throws(() => config.validateAdapterOptions(), Error, 'PostgreSQL backup and restore are not implemented by this adapter.');
});

test('quoteIdentifier safely escapes quotes and rejects invalid PostgreSQL identifiers', () => {
  assert.equal(quoteIdentifier('customer"data'), '"customer""data"');
  assert.throws(() => quoteIdentifier(''), TypeError, 'PostgreSQL identifiers must be non-empty');
  assert.throws(() => quoteIdentifier('nul\0byte'), TypeError, 'PostgreSQL identifiers must be non-empty');
  assert.throws(() => quoteIdentifier('é'.repeat(32)), TypeError, 'PostgreSQL identifiers must be non-empty');
});
