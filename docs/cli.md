# CLI reference

The package declares the `msr-postgres` executable. Before npm publication, build the repository and invoke it with Node as described in [Getting Started](getting-started.md). `node dist/cli.js --help` prints the command help from the built checkout.

## Commands

```text
msr-postgres migrate [targetVersion]
msr-postgres list
msr-postgres down <targetVersion>
msr-postgres validate
```

- `migrate` / `up` applies pending migrations, optionally through a target version.
- `list` shows discovered migrations and their status.
- `down` / `rollback` rolls back to the requested target version using migration rollback support from MSR Core.
- `validate` checks migration scripts without executing them.

The adapter does not expose the generic Core `backup`, `lock:status`, or `lock:release` commands. Their capabilities are not implemented here.

## Connection and shared options

PostgreSQL connection details can be provided through `pg`'s standard `PG*` environment variables, or via `--connection-string <uri>`. Adapter-specific `--schema <name>` selects an existing schema for history. Do not put connection strings or passwords in shell history; inject secrets through your runtime's secret manager.

Common options reported by `node dist/cli.js --help`:

| Option | Purpose |
| --- | --- |
| `--config-file <path>` | Load an MSR config file. |
| `--folder <path>` | Select the migrations folder (default `./migrations`). |
| `--table-name <name>` | Set the schema-history table name (default `schema_version`). |
| `--display-limit <number>` | Limit displayed migration rows; `0` means all. |
| `list`: `--number <count>` | Set how many migration rows the `list` command displays; `0` means all. |
| `--dry-run` | Ask Core to simulate a run without executing migrations. |
| `--logger <type>` | Select `console`, `file`, or `silent` logging. |
| `--log-level <level>` | Set the logging level. |
| `--log-file <path>` | Select the file when using the file logger. |
| `--format <format>` | Select table or JSON output. |
| `--connection-string <uri>` | Set PostgreSQL connection details for this invocation. |
| `--schema <name>` | Select the existing PostgreSQL schema for migration history. |

The `--schema` option selects the history-table schema only; it does not alter PostgreSQL's `search_path` for SQL inside migration files.

Examples, run after setting connection environment variables securely:

```bash
node dist/cli.js validate --folder ./migrations
node dist/cli.js list --folder ./migrations --format json
node dist/cli.js migrate --folder ./migrations --schema app
node dist/cli.js down 202612130001 --folder ./migrations --schema app
```

The adapter enforces `PER_MIGRATION` and does not support Core's generic backup or lock flags. See [writing migrations](writing-migrations.md) for transaction limitations and [integration-test instructions](../test/integration/README.md) for a disposable local database harness.
