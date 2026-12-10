# MSR PostgreSQL

MSR PostgreSQL is the PostgreSQL adapter project for [Migration Script Runner (MSR)](https://github.com/migration-script-runner/msr-core).

## Goal

The project aims to connect MSR's migration workflow to PostgreSQL. This describes the project's purpose; it does not imply that a runnable adapter or particular migration features are available yet.

## Development status

This repository is at an early scaffold stage. Its npm package is versioned `1.0.0` for the planned release and records the PostgreSQL driver, Core dependency, Node.js LTS range, and strict TypeScript compiler settings. Its public API currently exposes the Core-compatible `PostgresRunnerOptions` type alias; PostgreSQL connection and migration APIs are not implemented. Publishing is deferred until the v1.0.0 pipeline is complete.

## Development checks

Use Node.js 22 locally (`.nvmrc`); the package targets Node.js LTS 22, 24, and 26. Run `npm ci` to install dependencies, `npm run lint` to lint TypeScript, `npm run build` to clean and compile the package and declarations, and `npm test` to run lint, build, the compile-time API test, and package checks. `npm run test:integration` starts a disposable PostgreSQL container (default 19; selectable pinned maintained majors 15–19). `npm run test:integration:legacy` attempts a best-effort smoke check on PostgreSQL 8.4 when the local container engine supports its archived image. These test selections do not narrow the broader `pg` product target; see [integration-test instructions](test/integration/README.md) for limits and tested combinations. PostgreSQL adapter behavior is not implemented yet.

## Repository

- [GitHub repository](https://github.com/migration-script-runner/msr-postgres)
- [License](LICENSE): MIT License with Commons Clause and Attribution Requirements

## Community

- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
