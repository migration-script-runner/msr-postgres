import { IsolationLevel, type ITransactionalDB } from '@migration-script-runner/core';
import { Pool, type PoolConfig, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';

/** PostgreSQL connection shared by migrations and schema-history operations.
 * @example
 * ```ts
 * const db = new PostgresDatabase({ connectionString: process.env.DATABASE_URL });
 * const connected = await db.checkConnection();
 * await db.close();
 * ```
 */
export class PostgresDatabase implements ITransactionalDB {
  [key: string]: unknown;
  private transactionClient?: PoolClient;
  private pendingIsolation?: IsolationLevel;
  private ended = false;

  /**
   * Create a database wrapper around a `pg` pool.
   * @param poolConfig Options accepted by `pg.Pool`; credentials are never logged by this adapter.
   */
  constructor(poolConfig: PoolConfig) {
    this.pool = new Pool(poolConfig);
  }

  private readonly pool: Pool;

  /**
   * Check connectivity without exposing connection errors or credentials to callers.
   * @returns True when `SELECT 1` succeeds.
   * @example `if (!(await db.checkConnection())) throw new Error('Database unavailable');`
   */
  async checkConnection(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Execute raw SQL migration text on the active migration transaction when present.
   * @param sql SQL text supplied by a migration.
   * @returns Driver query rows.
   * @throws Error when PostgreSQL rejects the statement.
   * @example `await db.query('CREATE TABLE example (id integer)');`
   */
  async query(sql: string): Promise<unknown> {
    const result = this.transactionClient
      ? await this.transactionClient.query(sql)
      : await this.pool.query(sql);
    return result.rows;
  }

  /**
   * Execute parameterized adapter SQL and return typed rows.
   * @param sql Parameterized SQL with PostgreSQL `$n` placeholders.
   * @param values Bound values; identifiers must be quoted separately.
   * @returns The PostgreSQL query result.
   * @throws Error when PostgreSQL rejects the statement.
   * @example `const result = await db.queryWithValues<{ id: number }>('SELECT id FROM items WHERE id = $1', [1]);`
   */
  async queryWithValues<Row extends QueryResultRow>(
    sql: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    const executor = this.transactionClient ?? this.pool;
    return executor.query<Row>(sql, [...values]);
  }

  /**
   * Acquire one PostgreSQL connection and begin a transaction for a migration.
   * @returns Resolves after the transaction begins.
   * @throws Error if this runner already has an active transaction or PostgreSQL rejects BEGIN.
   * @example `await db.beginTransaction();`
   */
  async beginTransaction(): Promise<void> {
    if (this.transactionClient) {
      throw new Error('A PostgreSQL migration transaction is already active on this runner.');
    }
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      if (this.pendingIsolation) {
        await client.query(`SET TRANSACTION ISOLATION LEVEL ${this.pendingIsolation}`);
      }
      this.transactionClient = client;
      this.pendingIsolation = undefined;
    } catch (error) {
      this.pendingIsolation = undefined;
      client.release(error instanceof Error ? error : true);
      throw error;
    }
  }

  /**
   * Set an allowlisted Core isolation level for the next migration transaction.
   * @param level Core isolation enum value.
   * @returns Resolves after recording the level for the next transaction.
   * @throws TypeError if the level is outside Core's enum.
   * @example `await db.setIsolationLevel(IsolationLevel.READ_COMMITTED);`
   */
  async setIsolationLevel(level: IsolationLevel): Promise<void> {
    if (!Object.values(IsolationLevel).includes(level)) {
      throw new TypeError('Unsupported PostgreSQL transaction isolation level.');
    }
    this.pendingIsolation = level;
  }

  /**
   * Commit the active migration transaction and release its connection.
   * @returns Resolves after PostgreSQL confirms COMMIT.
   * @throws Error if there is no active transaction or COMMIT fails.
   * @example `await db.commit();`
   */
  async commit(): Promise<void> {
    const client = this.transactionClient;
    if (!client) throw new Error('No PostgreSQL migration transaction is active.');
    try {
      await client.query('COMMIT');
      this.transactionClient = undefined;
      client.release();
    } catch (error) {
      this.transactionClient = undefined;
      client.release(error instanceof Error ? error : true);
      throw error;
    }
  }

  /**
   * Roll back an active migration transaction; no-op if begin failed before acquisition.
   * @returns Resolves after rollback and connection release.
   * @throws Error if PostgreSQL rejects ROLLBACK.
   * @example `await db.rollback();`
   */
  async rollback(): Promise<void> {
    const client = this.transactionClient;
    if (!client) return;
    this.transactionClient = undefined;
    try {
      await client.query('ROLLBACK');
      client.release();
    } catch (error) {
      client.release(error instanceof Error ? error : true);
      throw error;
    }
  }

  /**
   * Roll back any active transaction and close the pool.
   * @returns Resolves after the connection pool closes.
   * @throws Error if rollback or pool shutdown fails.
   * @example `await runner.close();`
   */
  async close(): Promise<void> {
    if (this.ended) return;
    this.ended = true;
    try {
      await this.rollback();
    } finally {
      await this.pool.end();
    }
  }
}
