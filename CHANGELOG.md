# Changelog

All notable changes to MSR PostgreSQL are recorded here. The package manifest is currently versioned `1.0.0`, but **v1.0.0 has not been published**. This entry summarizes merged work on `main`; it is not a release announcement.

## [1.0.0] — Unreleased

### Added

- PostgreSQL adapter package using MSR Core and `pg`, with asynchronous runner setup, validated configuration, safely quoted schema-history identifiers, parameterized history writes, and `PER_MIGRATION` transaction handling. ([#7 / PR #16](https://github.com/migration-script-runner/msr-postgres/pull/16), [#18 / PR #19](https://github.com/migration-script-runner/msr-postgres/pull/19))
- CLI commands for migration, listing, validation, and explicit rollback; unavailable generic Core backup and lock commands/options are hidden. ([PR #16](https://github.com/migration-script-runner/msr-postgres/pull/16))
- Disposable, test-only PostgreSQL integration harness and a PostgreSQL 15–19 × Node.js 22/24/26 CI matrix. ([#5 / PR #14](https://github.com/migration-script-runner/msr-postgres/pull/14), [#6 / PR #15](https://github.com/migration-script-runner/msr-postgres/pull/15))
- Combined nyc/LCOV coverage reporting and a strict 100% local pre-commit coverage gate; CI reports coverage without enforcing a percentage threshold. ([#8 / PR #17](https://github.com/migration-script-runner/msr-postgres/pull/17), [#24 / PR #26](https://github.com/migration-script-runner/msr-postgres/pull/26), [#25 / PR #27](https://github.com/migration-script-runner/msr-postgres/pull/27))
- Package metadata, Node.js runtime constraints, public API declarations, community/security policies, issue/PR templates, and PostgreSQL-specific agent guidance. ([#3 / PR #12](https://github.com/migration-script-runner/msr-postgres/pull/12), [#4 / PR #13](https://github.com/migration-script-runner/msr-postgres/pull/13), [#22 / PR #29](https://github.com/migration-script-runner/msr-postgres/pull/29), [#23 / PR #34](https://github.com/migration-script-runner/msr-postgres/pull/34))
- Weekly npm Dependabot updates and a production dependency audit workflow. ([#6 / PR #15](https://github.com/migration-script-runner/msr-postgres/pull/15), [#21 / PR #28](https://github.com/migration-script-runner/msr-postgres/pull/28))

### Supported target and limits

- v1.0.0 targets PostgreSQL 15–19 and Node.js 22.12 or later in 22.x, 24.x, or 26.x. The broader PostgreSQL range documented by the `pg` driver does not expand the adapter's support target. See [SUPPORT-MATRIX.md](SUPPORT-MATRIX.md).
- The adapter does not provide backup/restore or migration locking. It requires `PER_MIGRATION`; statements that cannot run inside PostgreSQL transactions, including `CREATE INDEX CONCURRENTLY`, are outside the current migration path.
- The npm package is not yet available from the registry. No upgrade guide is needed until there are published versions or pre-release package consumers.
