import { MigrationScriptRunner, type IRunnerDependencies } from '@migration-script-runner/core';
import type { Config, IDB, IRunnerOptions } from '@migration-script-runner/core';
import { PostgresConfig } from './config/PostgresConfig';
import { PostgresHandler } from './handler/PostgresHandler';
import { PostgresDatabase } from './database/PostgresDatabase';

/** Public Core runner for executing PostgreSQL migrations.
 * @example
 * ```ts
 * const runner = await PostgresRunner.getInstance({ config: new PostgresConfig() });
 * try { await runner.up(); } finally { await runner.close(); }
 * ```
 */
export class PostgresRunner extends MigrationScriptRunner<PostgresDatabase, PostgresHandler, PostgresConfig> {
  private constructor(dependencies: IRunnerDependencies<PostgresDatabase, PostgresHandler, PostgresConfig>) {
    super(dependencies);
  }

  /**
   * Resolve config, connect PostgreSQL, and create a runner using Core's async factory contract.
   * @param options Core runner options with a PostgreSQL config.
   * @returns Ready migration runner.
   * @throws Error when configuration, connection, or handler initialization fails.
   * @example `const runner = await PostgresRunner.getInstance({ config: new PostgresConfig() });`
   */
  static override getInstance(options: IRunnerOptions<PostgresDatabase, PostgresConfig>): Promise<PostgresRunner> {
    return this.createInstance(
      options,
      () => new PostgresConfig(),
      (config) => PostgresHandler.getInstance(config),
      (dependencies) => new PostgresRunner(dependencies),
    );
  }

  /**
   * Close this runner's PostgreSQL connection pool.
   * @returns Resolves when the pool is closed.
   * @throws Error if an active transaction cannot be rolled back or the pool cannot close.
   * @example `await runner.close();`
   */
  async close(): Promise<void> {
    const handler = this.getHandler();
    await handler.db.close();
  }
}

/**
 * Generic Core options alias using this adapter's PostgreSQL runner and config types.
 * @example `const options: PostgresRunnerOptions = { config: new PostgresConfig() };`
 */
export type PostgresRunnerOptions<Database extends IDB = PostgresDatabase, RunnerConfig extends Config = PostgresConfig> = IRunnerOptions<Database, RunnerConfig>;
