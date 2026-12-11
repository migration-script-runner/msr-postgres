# Contributing to MSR PostgreSQL

Thanks for contributing. Use the repository's GitHub issues and pull requests for project work. Do not include personal contact details or credentials in issues, pull requests, commits, or examples.

## Development setup

The package selects Node.js 22 for local development in `.nvmrc` and declares Node.js 22.12 or later, 24, and 26 as supported runtime lines.

1. Install a supported Node.js version.
2. Clone this repository and install the locked dependencies:

   ```bash
   npm ci
   ```

3. Run the checks available in this checkout:

   ```bash
   npm run lint
   npm run build
   npm run typecheck
   npm run test:scripts
   npm run test:unit
   npm test
   npm run test:integration
   npm run test:coverage
   npm pack --dry-run
   ```

The primary unit and integration test suites are TypeScript tests run with Mocha 12 and Chai 4. `npm run test:scripts` separately runs JavaScript repository-script checks with Node's built-in test runner. `npm test` runs lint, a clean TypeScript build, type checks, repository-script tests, unit tests, and the disposable PostgreSQL integration suite. The runner integration tests verify connection, migration data and schema history, idempotent reruns, and rollback/history behavior after a migration failure. The harness uses fixed test-only settings and does not require developer or production database credentials. Never point tests at a production database or use production credentials.

`npm run test:coverage` combines nyc coverage from unit tests and the PostgreSQL 19 integration suite, including an LCOV report at `reports/coverage/lcov.info`. `npm run test:coverage:strict` applies the local 100% threshold; the pre-commit hook also runs build, type checks, lint, and repository-script tests. GitHub Actions reports coverage without enforcing the local percentage threshold.

Follow [the integration-test guide](test/integration/README.md) for Docker Compose prerequisites, PostgreSQL 15–19 image selection, the best-effort PostgreSQL 8.4 legacy check, service lifecycle, safety boundaries, migration fixtures, and cleanup.

## Issues and pull requests

- Search existing issues before opening a new one. Describe the goal, observed behavior, and relevant evidence without including secrets or private data.
- Follow the base branch and dependencies recorded in the issue. If they are unclear, ask the maintainer before starting.
- Keep a pull request focused. Include the checks you ran and update relevant documentation when behavior or contributor instructions change.
- Use a pull request title in the format `#<issue number>: <imperative title>`. Link the issue through GitHub's Development relationship; do not add a closing keyword to the PR body.
- Use commit messages in the format `#<issue number>: <imperative title>`, followed by a short body explaining what changed and why.
- Do not add AI attribution or `Co-Authored-By` lines to project commits.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For security concerns, see [SECURITY.md](SECURITY.md); do not publish vulnerability details.
