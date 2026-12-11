import {
  BackupMode,
  Config,
  RollbackStrategy,
  TransactionMode,
} from '@migration-script-runner/core';
import type { PoolConfig } from 'pg';

/** PostgreSQL connection and schema-history settings for the MSR adapter.
 * @example
 * ```ts
 * const config = new PostgresConfig();
 * config.connection = { connectionString: process.env.DATABASE_URL };
 * config.schema = 'app';
 * ```
 */
export class PostgresConfig extends Config {
  /** PostgreSQL settings passed to `pg.Pool`; omitted values use PG* environment variables. */
  connection: PoolConfig = {};

  /** Existing PostgreSQL schema for the history table. The server search path is used when omitted. */
  schema?: string;

  /** Create config with the adapter's supported transaction and capability defaults. @example `const config = new PostgresConfig();` */
  constructor() {
    super();
    this.transaction.mode = TransactionMode.PER_MIGRATION;
    this.transaction.retries = 1;
    this.locking.enabled = false;
    this.rollbackStrategy = RollbackStrategy.NONE;
    this.backupMode = BackupMode.MANUAL;
  }

  /**
   * Validate the subset of Core behavior implemented by this adapter.
   * @returns Resolves validation synchronously when supported options are selected.
   * @throws {RangeError} If transaction retries differ from the single-attempt policy.
   * @throws {Error} If unsupported transaction, backup, or locking behavior is requested.
   * @example `config.validateAdapterOptions();`
   */
  validateAdapterOptions(): void {
    if (this.transaction.mode !== TransactionMode.PER_MIGRATION) {
      throw new Error('PostgreSQL supports only PER_MIGRATION transaction mode.');
    }
    if (this.transaction.retries !== 1) {
      throw new RangeError('PostgreSQL migration retries must be set to 1.');
    }
    if (this.locking.enabled) {
      throw new Error('PostgreSQL migration locking is not implemented by this adapter yet.');
    }
    if (this.rollbackStrategy !== RollbackStrategy.NONE || this.backupMode !== BackupMode.MANUAL) {
      throw new Error('PostgreSQL backup and restore are not implemented by this adapter.');
    }
  }
}
