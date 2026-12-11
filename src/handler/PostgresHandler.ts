import type { IDatabaseMigrationHandler } from '@migration-script-runner/core';
import type { PostgresConfig } from '../config/PostgresConfig';
import { PostgresDatabase } from '../database/PostgresDatabase';
import { PostgresSchemaVersion } from '../schema/PostgresSchemaVersion';
import { getPackageVersion } from '../util/packageVersion';

/** Connects PostgreSQL and composes the Core database handler contract.
 * @example
 * ```ts
 * const handler = await PostgresHandler.getInstance(new PostgresConfig());
 * try { await handler.db.query('SELECT 1'); } finally { await handler.db.close(); }
 * ```
 */
export class PostgresHandler implements IDatabaseMigrationHandler<PostgresDatabase> {
  /** Database connection used by Core and migration scripts. */
  readonly db: PostgresDatabase;
  /** PostgreSQL schema-history service used by Core. */
  readonly schemaVersion: PostgresSchemaVersion;

  private constructor(db: PostgresDatabase, schemaVersion: PostgresSchemaVersion) {
    this.db = db;
    this.schemaVersion = schemaVersion;
  }

  /**
   * Establish and verify a PostgreSQL pool before exposing the handler.
   * @param config Validated PostgreSQL adapter config.
   * @returns Connected handler with history service.
   * @throws Error when the server is unreachable; the message excludes connection details.
   */
  static async getInstance(config: PostgresConfig): Promise<PostgresHandler> {
    config.validateAdapterOptions();
    const db = new PostgresDatabase(config.connection);
    if (!(await db.checkConnection())) {
      await db.close();
      throw new Error('Unable to connect to PostgreSQL. Check the database endpoint and credentials.');
    }
    return new PostgresHandler(db, new PostgresSchemaVersion(db, config.schema));
  }

  /**
   * Adapter display name used by Core execution summaries.
   * @returns Human-readable adapter name.
   * @example `handler.getName();`
   */
  getName(): string { return 'MSR PostgreSQL Runner'; }

  /**
   * Adapter package version used by Core execution summaries.
   * @returns Semver package version.
   * @throws Error if the package manifest cannot be read.
   * @example `handler.getVersion();`
   */
  getVersion(): string {
    return getPackageVersion();
  }
}
