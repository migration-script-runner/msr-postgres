# Writing migrations

MSR discovers files by timestamp and runs them in ascending timestamp order. The default Core filename patterns include:

- `V<12-digit timestamp>_<description>.up.sql` for SQL migrations.
- `V<12-digit timestamp>_<description>.js` for JavaScript migration classes.
- `V<12-digit timestamp>_<description>.ts` for TypeScript migration classes when the runtime can load TypeScript files.

SQL files are the format covered by this adapter's end-to-end migration tests. Core includes JavaScript and TypeScript loaders, but those migration formats are not covered by the PostgreSQL v1.0.0 integration matrix; TypeScript file loading also depends on runtime support or a loader registration in the application. The adapter does not install or register a TypeScript runtime loader for consumers.

## SQL example

Create `V202612130001_create_users.up.sql`:

```sql
CREATE TABLE app.users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
```

An optional paired file, `V202612130001_create_users.down.sql`, contains SQL for an explicit rollback to an earlier migration version. See [CLI reference](cli.md) for the `down` command.

## JavaScript/TypeScript migration shape

Core's loader expects exactly one exported class with an `up()` method. The method receives the database, migration metadata, and adapter handler:

```ts
import type { IMigrationInfo, IDatabaseMigrationHandler } from '@migration-script-runner/core';
import type { PostgresDatabase } from '@migration-script-runner/postgres';

export default class AddUserStatus {
  async up(
    db: PostgresDatabase,
    _info: IMigrationInfo,
    _handler: IDatabaseMigrationHandler<PostgresDatabase>,
  ): Promise<string> {
    await db.query("ALTER TABLE app.users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'");
    return 'Added user status';
  }
}
```

The method may optionally provide `down()` for an explicit rollback. Keep migrations deterministic, review the SQL before deployment, and use parameterized queries for runtime values in application code. Migration SQL is executed as authored.

## PostgreSQL and transaction behavior

- Each migration runs in its own `PER_MIGRATION` transaction. The successful migration's SQL and history row commit together. If a migration fails, that migration's transaction is rolled back; already completed migrations remain committed.
- The adapter allows one commit attempt and does not automatically replay a migration after an uncertain commit outcome.
- The current adapter does not offer a no-transaction mode. PostgreSQL statements that cannot run in a transaction block, including `CREATE INDEX CONCURRENTLY`, are therefore outside the supported migration path.
- The adapter does not implement backup/restore or database-level migration locking. Concurrent invocations are not serialized; coordinate deployments externally and use an independent database backup strategy.
- The configured history schema must already exist. If no schema is set, the connection's PostgreSQL current schema is used. The default history table is `schema_version`.
- `PostgresConfig.schema` selects where the adapter's history table is located. It does not set the connection's `search_path`; qualify application tables in migration SQL or configure the connection accordingly.

For a complete version boundary, see the [support matrix](../SUPPORT-MATRIX.md). For a disposable integration database, see [integration-test instructions](../test/integration/README.md).
