import { MigrationScript, type IMigrationInfo } from '@migration-script-runner/core';
import type { IMigrationScript } from '@migration-script-runner/core';
import { userInfo } from 'node:os';
import type { PostgresDatabase } from '../database/PostgresDatabase';

interface HistoryRow {
  timestamp: string;
  name: string;
  username: string;
  started_at: Date;
  finished_at: Date;
  result: string | null;
  checksum: string | null;
}

/** PostgreSQL persistence for executed migration metadata.
 * @example
 * ```ts
 * const records = new PostgresMigrationRecords(db, '"app"."schema_version"');
 * const applied = await records.getAllExecuted();
 * ```
 */
export class PostgresMigrationRecords implements IMigrationScript<PostgresDatabase> {
  /** @param db Database connection used for history statements. @param table Qualified, safely quoted history table. */
  constructor(private readonly db: PostgresDatabase, private readonly table: string) {}

  /**
   * Load migration history in timestamp order for Core's scanner.
   * @returns Executed migrations in ascending timestamp order.
   * @throws Error when PostgreSQL cannot read history.
   * @example `const applied = await records.getAllExecuted();`
   */
  async getAllExecuted(): Promise<MigrationScript<PostgresDatabase>[]> {
    const result = await this.db.queryWithValues<HistoryRow>(
      `SELECT timestamp::text, name, username, started_at, finished_at, result, checksum FROM ${this.table} ORDER BY timestamp ASC`,
    );
    return result.rows.map((row) => {
      const migration = new MigrationScript<PostgresDatabase>(row.name, '', Number(row.timestamp));
      migration.username = row.username;
      migration.startedAt = row.started_at.getTime();
      migration.finishedAt = row.finished_at.getTime();
      migration.result = row.result ?? undefined;
      migration.checksum = row.checksum ?? undefined;
      return migration;
    });
  }

  /**
   * Save one successful migration record; called inside Core's per-migration transaction.
   * @param details Core migration metadata, including timestamp and execution times.
   * @returns Resolves when the history row is inserted.
   * @throws Error when PostgreSQL rejects the history row.
   * @example `await records.save(migrationInfo);`
   */
  async save(details: IMigrationInfo): Promise<void> {
    const username = details.username || userInfo().username;
    await this.db.queryWithValues(
      `INSERT INTO ${this.table} (timestamp, name, username, started_at, finished_at, result, checksum) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [details.timestamp, details.name, username, new Date(details.startedAt), new Date(details.finishedAt), details.result ?? null, details.checksum ?? null],
    );
  }

  /**
   * Remove a history row by its unique migration timestamp.
   * @param timestamp Numeric migration timestamp.
   * @returns Resolves after the matching row is removed.
   * @throws Error when PostgreSQL rejects the delete statement.
   * @example `await records.remove(202612110001);`
   */
  async remove(timestamp: number): Promise<void> {
    await this.db.queryWithValues(`DELETE FROM ${this.table} WHERE timestamp = $1`, [timestamp]);
  }
}
