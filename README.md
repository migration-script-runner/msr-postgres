# MSR PostgreSQL

[![Test](https://github.com/migration-script-runner/msr-postgres/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/migration-script-runner/msr-postgres/actions/workflows/test.yml)
[![Coverage Status](https://coveralls.io/repos/github/migration-script-runner/msr-postgres/badge.svg?branch=main)](https://coveralls.io/github/migration-script-runner/msr-postgres?branch=main)

MSR PostgreSQL is the PostgreSQL adapter for [Migration Script Runner (MSR)](https://github.com/migration-script-runner/msr-core). It uses the Core runner and the `pg` connection pool to apply ordered SQL migrations and record successful runs in PostgreSQL. MSR Core also provides JavaScript and TypeScript migration loaders; see [migration-writing guidance](docs/writing-migrations.md) for their verification limits.

For v1.0.0, the adapter targets **PostgreSQL 15–19** and Node.js 22, 24, or 26. The `pg` driver supports a wider range of PostgreSQL server versions; that driver range does not extend this adapter's product support. See the [support matrix](SUPPORT-MATRIX.md) for tested combinations and limits.

## Getting started

The package manifest is versioned `1.0.0`, but the package has not been published to npm. To try the adapter before publication, clone this repository and follow [Getting Started](docs/getting-started.md). The [documentation index](docs/README.md) links to library, CLI, API, and migration-writing guidance.

Create a migration such as `migrations/V202612110001_create_users.up.sql`:

```sql
CREATE TABLE app.users (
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
# Inject PGPASSWORD securely through your runtime or secret manager.
node dist/cli.js migrate --folder ./migrations
```

The CLI also accepts `--connection-string <uri>` and `--schema <name>`. The schema option selects where migration history is stored; it does not change PostgreSQL's `search_path` for migration SQL, so qualify application objects such as `app.users` or configure the connection's search path. Prefer environment or secret-store configuration for credentials so they do not end up in shell history. The selected history schema must already exist.

The library API can be used directly when the package is available to the application (for example, after npm publication or from a built local checkout):

```js
const { PostgresConfig, PostgresRunner } = require('@migration-script-runner/postgres');

const config = new PostgresConfig();
config.connection = { connectionString: process.env.DATABASE_URL };
config.folder = './migrations';

async function main() {
  const runner = await PostgresRunner.getInstance({ config });
  try {
    const result = await runner.up();
    if (!result.success) process.exitCode = 1;
  } finally {
    await runner.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

Always close the runner to release its PostgreSQL pool. The library and CLI target Node.js 22, 24, and 26 with PostgreSQL 15–19. All 15 combinations are exercised by the GitHub Actions service matrix. The optional PostgreSQL 8.4 harness command is best-effort infrastructure smoke only; it does not widen product support. See [integration test instructions](test/integration/README.md) for exact test coverage and limitations.

## Migration history and behavior

MSR creates the configured history table (default `schema_version`) in the configured existing schema, or in PostgreSQL's current schema when `schema` is omitted. It uses quoted PostgreSQL identifiers and validates the history columns before reading or writing them. Each successful row stores the migration timestamp and filename, the local operating-system username when Core does not supply one, start and finish times, result, and checksum.

The adapter runs each migration in a `PER_MIGRATION` transaction. The migration SQL and its history row commit together. A failed migration is rolled back; earlier migrations that already committed remain recorded. Transaction retries are fixed to one attempt to avoid replay after an uncertain commit. PostgreSQL isolation levels are applied through `SET TRANSACTION` on the migration's connection.

The adapter does not implement backup/restore or migration locking. Core's generic CLI also defines backup and lock commands, but those capabilities are unavailable in this adapter. Concurrent invocations are not serialized. Migrations that PostgreSQL forbids inside a transaction, such as `CREATE INDEX CONCURRENTLY`, are not supported by the current transaction path. The adapter's v1.0.0 PostgreSQL 15–19 support target is narrower than the `pg` driver's server compatibility range.

## Development checks

Use Node.js 22 locally (`.nvmrc`). Run `npm ci` and `npm test` for lint/build/type checks, repository-script tests, unit tests, and the disposable PostgreSQL end-to-end suite. The integration harness binds only to `127.0.0.1:55432`, uses test-only credentials, and removes its container and fixtures after the run. Select a maintained server major with `npm run test:integration -- --postgres-major=15` (15–19 are available). See [test/integration/README.md](test/integration/README.md) for manual lifecycle commands and verified combinations.

`npm run test:coverage` runs TypeScript/Mocha unit and PostgreSQL 19 integration tests with nyc, writing text, LCOV, and HTML reports under `reports/coverage/`. The LCOV file is `reports/coverage/lcov.info`. The installed Git pre-commit hook runs build, type checks, lint, repository-script tests, and coverage with 100% statements, branches, functions, and lines required. This local gate starts a disposable PostgreSQL container, so Docker must be available. GitHub Actions reports combined coverage in its Node 22 / PostgreSQL 19 matrix job and runs the full PostgreSQL 15–19 × Node 22/24/26 matrix; no CI job applies a coverage percentage threshold. See [coverage policy](COVERAGE.md) for the baseline and current results.

## Repository

- [GitHub repository](https://github.com/migration-script-runner/msr-postgres)
- [License](LICENSE): MIT License with Commons Clause and Attribution Requirements
- [Support matrix and decisions](SUPPORT-MATRIX.md)

## Documentation

- [Getting Started](docs/getting-started.md)
- [Library usage](docs/library.md)
- [CLI reference](docs/cli.md)
- [API reference](docs/api-reference.md)
- [Writing migrations](docs/writing-migrations.md)
- [Changelog](CHANGELOG.md)

## Community

- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
