# Changelog

Notable changes are recorded here under the version in which they are planned. This package is not yet published. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Add the MSR PostgreSQL adapter with an asynchronous library runner, PostgreSQL connection configuration, a schema-history table, and CLI commands to migrate, list, validate, and explicitly roll back migrations. ([implementation](https://github.com/migration-script-runner/msr-postgres/pull/16), [runner integration](https://github.com/migration-script-runner/msr-postgres/pull/19))
- Execute each migration in a `PER_MIGRATION` transaction and save its history record with the migration. A failing migration rolls back its transaction while previously completed migrations remain recorded. ([implementation](https://github.com/migration-script-runner/msr-postgres/pull/16), [integration coverage](https://github.com/migration-script-runner/msr-postgres/pull/19))
- Add user guides for setup, library usage, the CLI, the API, and PostgreSQL migration files. See the [documentation index](docs/README.md).

For the PostgreSQL and Node.js support range and current adapter limitations, see the [support matrix](SUPPORT-MATRIX.md) and the [migration-writing guide](docs/writing-migrations.md).
