import type { Config, IDB, IRunnerOptions } from '@migration-script-runner/core';

/**
 * Core-compatible options for configuring an MSR PostgreSQL runner.
 *
 * This alias exposes the shared runner options contract. PostgreSQL connection
 * and migration behavior are implemented separately in issue #7.
 *
 * @example
 * ```ts
 * import type { PostgresRunnerOptions } from '@migration-script-runner/postgres';
 * import type { IDB } from '@migration-script-runner/core';
 *
 * interface AppDatabase extends IDB {
 *   query(sql: string): Promise<unknown>;
 * }
 *
 * const options: PostgresRunnerOptions<AppDatabase> = {};
 * ```
 */
export type PostgresRunnerOptions<
  Database extends IDB = IDB,
  RunnerConfig extends Config = Config,
> = IRunnerOptions<Database, RunnerConfig>;
