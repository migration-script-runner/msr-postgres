import type { ISchemaVersion } from '@migration-script-runner/core';
import type { PostgresDatabase } from '../database/PostgresDatabase';
import { quoteIdentifier } from '../util/quoteIdentifier';
import { PostgresMigrationRecords } from './PostgresMigrationRecords';

interface ExistsRow { exists: boolean }
interface SchemaRow { schema_name: string }
interface ColumnRow { column_name: string; data_type: string; is_nullable: string }
interface PrimaryKeyRow { column_name: string }

const requiredColumns = new Map<string, string>([
  ['timestamp', 'bigint'], ['name', 'text'], ['username', 'text'],
  ['started_at', 'timestamp with time zone'], ['finished_at', 'timestamp with time zone'],
  ['result', 'text'], ['checksum', 'text'],
]);

/** PostgreSQL schema-version table management and migration history.
 * @example
 * ```ts
 * const history = new PostgresSchemaVersion(db, 'app');
 * await history.isInitialized('schema_version');
 * ```
 */
export class PostgresSchemaVersion implements ISchemaVersion<PostgresDatabase> {
  /** @param db PostgreSQL connection used by migration execution. @param schema Optional existing schema name. */
  constructor(private readonly db: PostgresDatabase, private readonly schema?: string) {}

  /**
   * Core calls this at initialization; table names are quoted as identifiers, never interpolated raw.
   * @param tableName Core's configured history-table name.
   * @returns True when the table exists in the configured/current schema.
   * @throws Error when PostgreSQL cannot resolve the schema or query the catalog.
   * @example `const initialized = await history.isInitialized('schema_version');`
   */
  async isInitialized(tableName: string): Promise<boolean> {
    const table = await this.tableIdentity(tableName);
    const result = await this.db.queryWithValues<ExistsRow>('SELECT to_regclass($1) IS NOT NULL AS exists', [table.regclass]);
    return result.rows[0]?.exists ?? false;
  }

  /**
   * Create the schema-history table with the required MSR fields and optional SHA-256 checksum.
   * @param tableName Core's configured history-table name.
   * @returns True if this call created the table; false if it already existed.
   * @throws Error when the schema is unavailable or PostgreSQL rejects table creation.
   * @example `await history.createTable('schema_version');`
   */
  async createTable(tableName: string): Promise<boolean> {
    const table = await this.tableIdentity(tableName);
    const exists = await this.isInitialized(tableName);
    await this.db.query(
      `CREATE TABLE IF NOT EXISTS ${table.qualified} (timestamp BIGINT PRIMARY KEY, name TEXT NOT NULL, username TEXT NOT NULL, started_at TIMESTAMPTZ NOT NULL, finished_at TIMESTAMPTZ NOT NULL, result TEXT NULL, checksum TEXT NULL)`,
    );
    return !exists;
  }

  /**
   * Verify required history columns and types before Core reads or writes migration records.
   * @param tableName Core's configured history-table name.
   * @returns True when the required columns, nullability, types, and primary key match.
   * @throws Error when PostgreSQL cannot query its information schema.
   * @example `if (!(await history.validateTable('schema_version'))) throw new Error('Invalid history table');`
   */
  async validateTable(tableName: string): Promise<boolean> {
    const table = await this.tableIdentity(tableName);
    const result = await this.db.queryWithValues<ColumnRow>(
      'SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2',
      [table.schema, tableName],
    );
    const columns = new Map(result.rows.map((column) => [column.column_name, column]));
    const hasExpectedColumns = [...requiredColumns].every(([name, type]) =>
      columns.get(name)?.data_type === type
      && columns.get(name)?.is_nullable === (name === 'result' || name === 'checksum' ? 'YES' : 'NO'));
    const primaryKey = await this.db.queryWithValues<PrimaryKeyRow>(
      'SELECT kcu.column_name FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema AND tc.table_name = kcu.table_name WHERE tc.constraint_type = $1 AND tc.table_schema = $2 AND tc.table_name = $3',
      ['PRIMARY KEY', table.schema, tableName],
    );
    return hasExpectedColumns && primaryKey.rows.length === 1 && primaryKey.rows[0].column_name === 'timestamp';
  }

  /**
   * Core-facing storage interface for migration records.
   * @returns The adapter's migration-record persistence service.
   * @example `await history.migrationRecords.getAllExecuted();`
   */
  get migrationRecords(): PostgresMigrationRecords {
    return new PostgresMigrationRecords(this.db, this.lastQualifiedTable);
  }

  private lastQualifiedTable = '';

  private async tableIdentity(tableName: string): Promise<{ schema: string; regclass: string; qualified: string }> {
    const tableId = quoteIdentifier(tableName);
    const schema = this.schema ?? (await this.db.queryWithValues<SchemaRow>('SELECT current_schema() AS schema_name')).rows[0]?.schema_name;
    if (!schema) throw new Error('PostgreSQL current_schema() returned no schema.');
    const schemaId = quoteIdentifier(schema);
    const qualified = `${schemaId}.${tableId}`;
    this.lastQualifiedTable = qualified;
    return { schema, regclass: qualified, qualified };
  }
}
