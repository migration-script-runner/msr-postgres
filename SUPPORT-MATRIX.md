# PostgreSQL support matrix and v1.0.0 behavior

**Status:** v1.0.0 support decision and as-built summary. The package is not published.
**Checked:** 2026-12-13.

## Supported runtime and database versions

| Component | v1.0.0 target | Evidence |
| --- | --- | --- |
| PostgreSQL server | 15–19 | All five majors run in the required GitHub Actions matrix. The owner selected this adapter range; see the [issue #9 decision update](https://github.com/migration-script-runner/msr-postgres/issues/9#issuecomment-7660866976). |
| Node.js | 22.12 or later in 22.x, 24.x, and 26.x | Declared by `package.json`; `.nvmrc` selects 22. CI tests each supported line with every PostgreSQL major. |
| MSR Core | `^1.0.0` | Runtime dependency in `package.json`. |
| PostgreSQL driver | `pg` `^8.23.1` | Runtime dependency in `package.json`. |

The upstream `pg` project documents compatibility with PostgreSQL 8.x through the latest server version ([node-postgres](https://node-postgres.com/)). That broader driver compatibility is distinct from this adapter's **PostgreSQL 15–19 product support target** and does not imply that MSR PostgreSQL supports older servers.

GitHub Actions tests the full **PostgreSQL 15–19 × Node.js 22/24/26** matrix. The test workflow runs lint, build, type checks, repository-script tests, unit tests, and isolated PostgreSQL integration tests; the Node 22/PostgreSQL 19 job also reports combined coverage. The matrix passed on reviewed `main` commit [`affd25f`](https://github.com/migration-script-runner/msr-postgres/commit/affd25f65f2a4b89164ec707d06195d08f18f113) ([test run](https://github.com/migration-script-runner/msr-postgres/actions/runs/48983158619)).

The local integration harness has an optional PostgreSQL 8.4 image smoke command. It is best-effort infrastructure coverage only: Docker engines may reject that legacy image manifest, it is not in CI, and it does not add PostgreSQL 8.4 to the product support range. PostgreSQL 8.0–8.3 have no official image in the harness. See [integration-test instructions](test/integration/README.md) for exact image pins and limitations.

## Implemented adapter behavior

- The package exports `PostgresConfig`, `PostgresDatabase`, `PostgresHandler`, `PostgresMigrationRecords`, `PostgresSchemaVersion`, `PostgresRunner`, `PostgresRunnerOptions`, `createPostgresCLI`, and `quoteIdentifier`; see the [API reference](docs/api-reference.md).
- The CLI provides `migrate`/`up`, `list`, `down`/`rollback`, and `validate`. Backup and lock commands and their flags are not exposed because the adapter does not implement those capabilities.
- PostgreSQL connection settings use `pg.PoolConfig`; omitted driver options follow the documented `pg` environment-variable defaults. The adapter does not log credentials.
- The history table defaults to `schema_version` in the selected existing schema, or PostgreSQL's current schema when no schema is configured. Identifiers are quoted, values are parameterized, and the table's required columns and primary key are validated.
- Migration execution uses `PER_MIGRATION` transactions and a single commit attempt. The migration's SQL and history row commit together when its statements are transaction-safe. A failed migration is rolled back; earlier migrations that committed remain recorded.
- Database migrations are validated and ordered by the timestamp parsed from Core's configured migration filename patterns. The integration suite exercises SQL `.up.sql` migrations, persisted history, idempotent reruns, and failure rollback.

## Unsupported or deferred behavior

- Adapter-managed backup and restore are not implemented. No backup library or file-copy strategy is selected.
- Adapter-level or distributed migration locking is not implemented. The adapter does not serialize concurrent CLI or library runs; coordinate deployment execution externally where needed. Core lock-lifecycle renewal remains a future shared goal, not an implemented adapter capability.
- The adapter enforces `PER_MIGRATION`, one commit attempt, and no automatic backup/restore failure strategy. It does not offer Core's generic `PER_BATCH` or `NONE` modes.
- Statements that PostgreSQL disallows inside a transaction, such as `CREATE INDEX CONCURRENTLY`, cannot run through the current adapter transaction path.
- The automated test matrix does not cover PostgreSQL versions below 15, other database products, or production database configurations.

## Research record and superseded proposal

Issue [#2](https://github.com/migration-script-runner/msr-postgres/issues/2) originally recorded a broader proposed `pg`-based database target before the adapter had implementation or CI. The owner later narrowed the v1.0.0 product target to PostgreSQL 15–19 after review of the implemented SQL and available integration matrix. The prior proposal remains historical context only; it is not the current support claim.

Verified references: [PostgreSQL versioning policy](https://www.postgresql.org/support/versioning/), [node-postgres compatibility](https://node-postgres.com/), [Node.js release schedule](https://nodejs.org/en/about/previous-releases), [Core 1.0.0 package](https://www.npmjs.com/package/@migration-script-runner/core), and [package manifest](package.json).
