# API reference

The package root exports the following PostgreSQL-specific types and functions. TypeScript declarations are emitted under `dist/`; this repository does not generate a hosted API site.

## Runner and configuration

- `PostgresRunner` — Core migration runner configured for PostgreSQL. Create it with the asynchronous `PostgresRunner.getInstance({ config })` factory and release its pool with `runner.close()`.
- `PostgresRunnerOptions<Database, RunnerConfig>` — generic alias to MSR Core's `IRunnerOptions`, defaulting to the PostgreSQL database and config types.
- `PostgresConfig` — extends Core `Config`; adds `connection: pg.PoolConfig` and optional `schema`. Defaults to `PER_MIGRATION`, one commit attempt, disabled locking, and no adapter backup/restore behavior. Only the adapter-supported options are accepted.

## Database and history

- `PostgresDatabase` — `pg`-backed Core database interface. Public methods include `checkConnection()`, `query()`, `queryWithValues()`, transaction methods, and `close()`. `query()` executes raw SQL supplied by migration code; adapter metadata queries use parameterized values.
- `PostgresHandler` — connects the database and provides Core's handler contract.
- `PostgresMigrationRecords` — reads, writes, and removes migration-history rows.
- `PostgresSchemaVersion` — creates and validates the configured history table.
- `quoteIdentifier(name)` — quotes a PostgreSQL identifier. Use bind parameters for values; SQL parameters cannot replace table or column names.

## CLI entry point

- `createPostgresCLI()` — returns the configured Commander program. The executable wrapper runs this program; see [CLI reference](cli.md) for commands and options.

For inherited runner methods and a complete contract, refer to the installed version of [MSR Core](https://github.com/migration-script-runner/msr-core). Public adapter usage is shown in [library usage](library.md). The checked-in `.d.ts` files are the final reference for signatures in a built package.
