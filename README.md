# MSR PostgreSQL

[![Test](https://github.com/migration-script-runner/msr-postgres/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/migration-script-runner/msr-postgres/actions/workflows/test.yml)
[![Coverage Status](https://coveralls.io/repos/github/migration-script-runner/msr-postgres/badge.svg?branch=main)](https://coveralls.io/github/migration-script-runner/msr-postgres?branch=main)

MSR PostgreSQL is the PostgreSQL adapter for [Migration Script Runner (MSR)](https://github.com/migration-script-runner/msr-core). It uses the Core runner and the `pg` connection pool to apply ordered SQL or JavaScript/TypeScript migrations and record successful runs in PostgreSQL.

## Getting started

The package is currently versioned `1.0.0` but has not been published. For local development, install it from this repository after running `npm ci` and `npm run build`.

Create a migration such as `migrations/V202612110001_create_users.up.sql`:

```sql
CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
```

The CLI uses standard `pg` `PG*` environment variables when connection options are omitted:

```bash
export PGHOST=localhost
export PGPORT=5432
export PGDATABASE=my_app
export PGUSER=my_app_migrator
export PGPASSWORD='use-your-secret-store'
msr-postgres migrate --folder ./migrations
```

The CLI also accepts `--connection-string <uri>` and `--schema <name>`. Prefer environment or secret-store configuration for credentials so they do not end up in shell history. The selected schema must already exist.

The library API can be used directly:

```js
const { PostgresConfig, PostgresRunner } = require('@migration-script-runner/postgres');

const config = new PostgresConfig();
config.connection = { connectionString: process.env.DATABASE_URL };
config.folder = './migrations';

const runner = await PostgresRunner.getInstance({ config });
try {
  const result = await runner.up();
  if (!result.success) process.exitCode = 1;
} finally {
  await runner.close();
}
```

Always close the runner to release its PostgreSQL pool. The library and CLI support the Node.js LTS lines 22, 24, and 26, and the PostgreSQL versions supported by `pg` 8.x. The automated service matrix currently tests PostgreSQL 15–19 on each supported Node line. PostgreSQL 8.4 is an optional legacy smoke attempt only; see [integration test instructions](test/integration/README.md) for exact test coverage and limitations.

## Migration history and behavior

MSR creates the configured history table (default `schema_version`) in the configured existing schema, or in PostgreSQL's current schema when `schema` is omitted. It uses quoted PostgreSQL identifiers and validates the history columns before reading or writing them. Each successful row stores the migration timestamp and filename, the local operating-system username when Core does not supply one, start and finish times, result, and checksum.

The adapter runs each migration in a `PER_MIGRATION` transaction. The migration SQL and its history row commit together. A failed migration is rolled back; earlier migrations that already committed remain recorded. Transaction retries are fixed to one attempt to avoid replay after an uncertain commit. PostgreSQL isolation levels are applied through `SET TRANSACTION` on the migration's connection.

The first release path does not implement adapter backup/restore or migration locking. Core's generic CLI also lists backup and lock commands; those capabilities are unavailable in this adapter. Concurrent invocations are not serialized. Migrations that PostgreSQL forbids inside a transaction, such as `CREATE INDEX CONCURRENTLY`, are not supported by the current default transaction path. Backup/restore strategy and Core lock lifecycle remain separate decisions. Do not treat the product's `pg`-based version target as evidence that every PostgreSQL version has been tested.

## Development checks

Use Node.js 22 locally (`.nvmrc`). Run `npm ci` and `npm test` for lint/build/type checks, repository-script tests, unit tests, and the disposable PostgreSQL end-to-end suite. The integration harness binds only to `127.0.0.1:55432`, uses test-only credentials, and removes its container and fixtures after the run. Select a maintained server major with `npm run test:integration -- --postgres-major=15` (15–19 are available). See [test/integration/README.md](test/integration/README.md) for manual lifecycle commands and verified combinations.

`npm run test:coverage` runs TypeScript/Mocha unit and PostgreSQL 19 integration tests with nyc, writing text, LCOV, and HTML reports under `reports/coverage/`. The LCOV file is `reports/coverage/lcov.info`. The installed Git pre-commit hook runs build, type checks, lint, repository-script tests, and coverage with 100% statements, branches, functions, and lines required. This local gate starts a disposable PostgreSQL container, so Docker must be available. GitHub Actions reports combined coverage in its Node 22 / PostgreSQL 19 matrix job and runs the full PostgreSQL 15–19 × Node 22/24/26 matrix; no CI job applies a coverage percentage threshold. See [coverage policy](COVERAGE.md) for the baseline and current results.

## Repository

- [GitHub repository](https://github.com/migration-script-runner/msr-postgres)
- [License](LICENSE): MIT License with Commons Clause and Attribution Requirements
- [Support matrix and decisions](SUPPORT-MATRIX.md)

## Community

- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
