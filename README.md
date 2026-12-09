# MSR PostgreSQL

MSR PostgreSQL is the PostgreSQL adapter project for [Migration Script Runner (MSR)](https://github.com/migration-script-runner/msr-core).

## Goal

The project aims to connect MSR's migration workflow to PostgreSQL. This describes the project's purpose; it does not imply that a runnable adapter or particular migration features are available yet.

## Development status

This repository is at an early scaffold stage. Its npm package is versioned `1.0.0` for the planned release and records the PostgreSQL driver, Core dependency, Node.js LTS range, and strict TypeScript compiler settings. Its public API currently exposes only read-only package metadata; PostgreSQL connection and migration APIs are not implemented. Publishing is deferred until the v1.0.0 pipeline is complete.

## Development checks

Run `npm ci` to install the locked dependencies, `npm run build` to compile the TypeScript package entry point and declarations, and `npm test` to verify package metadata and the public export. These checks do not exercise database behavior. Lint, adapter unit/integration tests, and documentation commands will be added when their source files and environments exist.

## Repository

- [GitHub repository](https://github.com/migration-script-runner/msr-postgres)
- [License](LICENSE): MIT License with Commons Clause and Attribution Requirements
