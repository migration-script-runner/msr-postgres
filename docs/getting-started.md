# Getting Started

MSR PostgreSQL v1.0.0 targets PostgreSQL 15–19 and Node.js 22.12 or later in 22.x, 24.x, or 26.x. The adapter package is not published to npm yet, so the steps below use a local checkout. See the [support matrix](../SUPPORT-MATRIX.md) for current validation evidence.

## Prepare the adapter

Clone the repository and build its CLI:

```bash
git clone https://github.com/migration-script-runner/msr-postgres.git
cd msr-postgres
npm ci
npm run build
```

The built executable is `dist/cli.js`. Until the package is published, run it with Node from this checkout:

```bash
node dist/cli.js --help
```

## Configure PostgreSQL access

Create a database and an existing schema for the migration role. The role needs the PostgreSQL privileges required by the migrations and permission to create and use the schema-history table. The adapter accepts standard [`pg` pool options](https://node-postgres.com/features/connecting); when a value is omitted, `pg` may read its documented `PG*` environment variables.

Provide credentials through your deployment's secret manager or process environment. Avoid placing passwords in source control, issue text, or shell history. For example, set `PGHOST`, `PGPORT`, `PGDATABASE`, and `PGUSER` in the process environment and provide `PGPASSWORD` through the environment injection mechanism used by your platform.

## Create and run a SQL migration

Create `migrations/V202612130001_create_users.up.sql`:

```sql
CREATE TABLE app.users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
```

From the adapter checkout, run:

```bash
PGHOST=localhost PGPORT=5432 PGDATABASE=my_app PGUSER=my_app_migrator \
  node dist/cli.js migrate --folder /path/to/my_app/migrations --schema app
```

Set authentication separately through a secret manager. The database and `app` schema must already exist. `--schema` selects the history-table schema; it does not change the connection's `search_path` for migration SQL. Qualify application objects (as above) or configure the connection's search path. If `--schema` is omitted, PostgreSQL's current schema is used for history.

The adapter creates and validates the `schema_version` history table by default. Each migration runs with its history record in one `PER_MIGRATION` transaction. See [writing migrations](writing-migrations.md) for transaction limits, and [CLI usage](cli.md) for listing and validating migrations.

For the library API, see [library usage](library.md). For contribution checks and the isolated database harness, see [CONTRIBUTING.md](../CONTRIBUTING.md) and the [integration-test guide](../test/integration/README.md).
