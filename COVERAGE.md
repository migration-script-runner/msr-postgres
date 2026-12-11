# Coverage policy

Coverage is measured against the adapter's compiled `dist/**/*.js`, with source maps resolving reports to `src/**/*.ts`.

The initial combined unit and disposable PostgreSQL integration baseline was 94.20% statements/lines, 84.88% branches, and 91.66% functions. The largest gaps were transaction failure cleanup, nullable and fallback migration-history fields, schema-history edge cases, and the CLI's actual runner-creation path. Exercising that CLI path exposed that MSR Core supplied a base `Config` instance without the PostgreSQL validation method; the CLI now copies resolved options into a `PostgresConfig` before creating the runner.

After adding behavior tests for those paths, `npm run test:coverage:strict` reports 100% statements, branches, functions, and lines. It runs lint, build, type checks, unit tests, and the disposable PostgreSQL 19 integration suite. The generated text, LCOV, and HTML reports are written to `reports/coverage/` and are not committed.

Husky runs the strict command as the local pre-commit gate. It requires Docker to start the isolated PostgreSQL service. GitHub Actions reports the combined coverage metrics on the Node 22 / PostgreSQL 19 matrix row and runs the complete PostgreSQL 15–19 × Node 22/24/26 matrix. CI does not fail because a coverage percentage is below the local 100% target; build, lint, unit-test, integration-test, and dependency-audit failures remain blocking under their own checks.
