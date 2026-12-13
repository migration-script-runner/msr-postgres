# Library usage

Use the library API when an application needs to start or inspect migrations from Node.js. The npm package manifest is ready for publication but the package is currently unavailable from the npm registry. Once it is installed in an application, import the public adapter API from `@migration-script-runner/postgres`.

```ts
import { PostgresConfig, PostgresRunner } from '@migration-script-runner/postgres';

const config = new PostgresConfig();
config.connection = { connectionString: process.env.DATABASE_URL };
config.folder = './migrations';
config.schema = 'app'; // The schema must already exist.

const runner = await PostgresRunner.getInstance({ config });
try {
  const result = await runner.up();
  if (!result.success) {
    process.exitCode = 1;
  }
} finally {
  await runner.close();
}
```

`DATABASE_URL` should be supplied by the application's secret manager or runtime environment, not committed to source control. Alternatively, configure `connection` with `pg.PoolConfig` fields; omitted connection values follow `pg`'s documented environment-variable behavior.

`config.schema` selects the existing schema used for migration history. It does not change the PostgreSQL connection's `search_path` for SQL executed by migrations; qualify application objects in migration SQL or configure the connection's search path.

`PostgresRunner.getInstance()` validates adapter options, checks the PostgreSQL connection, initializes schema history, and returns a ready runner. Always call `close()` in `finally` so the pool is released. Core runner methods such as `up()`, `list()`, `validate()`, and `down(targetVersion)` are inherited; see the [CLI reference](cli.md) for corresponding operations and their scope.

The adapter requires `PER_MIGRATION`, one commit attempt, and disables Core's generic backup/restore and locking features. It does not serialize concurrent runners. See [migration behavior](writing-migrations.md) before deploying changes.
