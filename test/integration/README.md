# PostgreSQL integration tests

## Prerequisites and service

Install Node.js 22, 24, or 26 and Docker Engine with the Docker Compose plugin. The harness uses the official `postgres:19.0-alpine3.25` image pinned by digest, selected as the current PostgreSQL release for this representative service test. This test target does not define the adapter's full server compatibility range; see the [support matrix](../../SUPPORT-MATRIX.md).

Install dependencies once from the repository root:

```bash
npm ci
```

Run the complete isolated suite with:

```bash
npm run test:integration
```

This command starts the Compose service, waits for its health check, runs the integration tests, then removes the container and its data even when a test fails. The service binds only to `127.0.0.1:55432`. Run one suite at a time; a process interruption may skip JavaScript cleanup, so run the teardown command below afterward.

For manual lifecycle control, use these commands from the repository root:

```bash
npm run test:integration:up
npm run test:integration
npm run test:integration:down
```

The final command removes the Compose container and volumes. The database data directory is also mounted on container tmpfs, so it is not persisted as a Docker volume.

## Safety and fixtures

The harness creates its own PostgreSQL service with fixed test-only database, user, and password values. The test client pins the host, port, database, user, password, and TLS mode in `connection.mjs`; it does not read `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, or `PGPASSWORD` to select a connection. A safety guard rejects endpoint or credential overrides, and the smoke test verifies the connected database, user, and exact PostgreSQL version before creating data.

Each smoke-test run creates a uniquely named schema, inserts and reads a small fixture table, and drops the schema in `finally`. The runner then tears down the entire disposable service. The harness needs no application or production database credentials. A port conflict on 55432 causes the service startup to fail rather than redirecting tests to another endpoint.

This harness verifies service isolation and fixture cleanup only. Add adapter behavior tests alongside the corresponding implementation; CI configuration remains in issue #6.
