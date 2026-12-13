# PostgreSQL integration tests

## Prerequisites and service

Install Node.js 22, 24, or 26 and Docker Engine with the Docker Compose plugin. The maintained-major matrix selects official PostgreSQL 15–19 images pinned by immutable digest; PostgreSQL 19 is the default and the v1.0.0 adapter target is PostgreSQL 15–19. An opt-in best-effort legacy selector uses the official `postgres:8.4` image pinned to digest `sha256:2cf75313f548c4b0149e16b9ec713c33b62051dda216107295df76739564a973`. This image is over 11 years old, amd64-only, and no longer maintained. It is an infrastructure smoke attempt only and does not extend adapter support. The exact image references live in [`images.mjs`](images.mjs); see the [support matrix](../../SUPPORT-MATRIX.md) for the separate product and driver ranges.

Install dependencies once from the repository root:

```bash
npm ci
```

Run the maintained-major smoke suite on the default major or select another major:

```bash
npm run test:integration
npm run test:integration -- --postgres-major=15
npm run test:integration -- --postgres-major 18
```

The maintained-major selector accepts 15, 16, 17, 18, and 19, mapping each value to a checked-in digest-pinned image. The runner starts Compose, waits for health, passes the selected expected version to the TypeScript/Mocha integration suite, and checks the server-reported version before fixture setup. It then removes the container and its data even when a test fails.

The optional legacy smoke command is:

```bash
npm run test:integration:legacy
```

It uses the same fixed loopback service and checks the server's PostgreSQL 8.4 version. Some current container engines reject the legacy image's Docker manifest v1 format; in that case this command fails before the smoke test, reports the infrastructure limitation, and does not count as a passing check. Do not replace this official image with an unreviewed third-party image to make the command pass.

The service binds only to `127.0.0.1:55432`, uses a fixed test-only database/user/password, and keeps data on container tmpfs. Run one suite at a time; a process interruption can skip JavaScript cleanup, so use the teardown command below afterward.

For manual lifecycle control, start one selected image, run the smoke test with the same expected major, and tear down the project:

```bash
npm run test:integration:up -- --postgres-major=15
MSR_EXPECTED_POSTGRES_VERSION=15 ./node_modules/.bin/mocha --config .mocharc.integration.json --grep "connects to the disposable"
npm run test:integration:down
```

Change `15` consistently in the first two commands to another major from 15–19. The final command removes the Compose container and volumes. The database data directory is also mounted on container tmpfs, so it is not persisted as a Docker volume.

## Safety and fixtures

The harness creates its own PostgreSQL service with fixed test-only database, user, and password values. The test client pins the host, port, database, user, password, and TLS mode in `connection.mjs`; it does not read `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, or `PGPASSWORD` to select a connection. A safety guard rejects endpoint or credential overrides, and the smoke test verifies the database, user, and selected PostgreSQL version before creating data.

Each smoke-test run creates a uniquely named schema, inserts and reads a small fixture table, and drops the schema in `finally`. Runner-level integration cases also execute migrations and verify data/history, reruns, and transaction rollback. The runner then tears down the entire disposable service. The harness needs no application or production database credentials. A port conflict on 55432 causes service startup to fail rather than redirecting tests to another endpoint.

## Verified combinations and limits

Checked on 2026-12-13: GitHub Actions passed the complete PostgreSQL 15–19 × Node.js 22/24/26 matrix on the reviewed `main` commit [`affd25f`](https://github.com/migration-script-runner/msr-postgres/commit/affd25f65f2a4b89164ec707d06195d08f18f113). Local `npm ci` and `npm test` also passed on Node.js 22.24.0, 24.24.0, and 26.15.0 against PostgreSQL 19 after the TypeScript/Mocha toolchain change. The PostgreSQL 8.4 legacy attempt could not run on the local Docker Engine/Containerd because it rejects the image's Docker manifest v1 format; it is not a passing combination and is excluded from CI. PostgreSQL 8.0–8.3 have no official Docker image in the available official tag set; PostgreSQL 9.x–14 are also not covered by this harness. These older versions are outside the adapter's PostgreSQL 15–19 v1.0.0 support target.

The harness also runs the adapter end-to-end tests through `PostgresRunner`. A successful-workflow test explicitly checks the adapter connection, runs two SQL migrations, verifies the resulting PostgreSQL rows and schema-history metadata, then reruns the same files and confirms zero new executions with unchanged data and history. A separate failure test verifies that a later failing migration rolls back its own schema changes while preserving earlier completed migration history. Each test creates a unique schema and temporary migration files, then removes both in `finally`; the harness removes the disposable service after the suite.
