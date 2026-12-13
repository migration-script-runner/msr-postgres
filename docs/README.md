# MSR PostgreSQL documentation

This directory contains user guidance for the MSR PostgreSQL adapter. It is a manually maintained Markdown guide set; this repository does not currently configure a documentation site generator or docs build command.

## User guides

- [Getting Started](getting-started.md) — requirements, local package availability, and a first SQL migration.
- [Library usage](library.md) — configure and close a `PostgresRunner` from Node.js.
- [CLI reference](cli.md) — commands, connection setup, and common options.
- [API reference](api-reference.md) — adapter exports and where to find inherited Core APIs.
- [Writing migrations](writing-migrations.md) — filenames, SQL, transaction behavior, and operational limits.
- [Support matrix](../SUPPORT-MATRIX.md) — supported PostgreSQL and Node.js versions, verified combinations, and deferred capabilities.
- [Integration-test guide](../test/integration/README.md) — disposable local PostgreSQL setup and test limits.
- [Changelog](../CHANGELOG.md) — merged v1.0.0 work; the package is not yet published.

## Upgrade guide decision

There is no published MSR PostgreSQL package, tagged adapter release, or identified pre-release package consumer. A version-to-version migration guide is not needed for v1.0.0. Reassess this when a later release changes the public API or persisted history format.
