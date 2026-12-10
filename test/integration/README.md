# PostgreSQL integration tests

## Prerequisites and service

Install Node.js 22, 24, or 26 and Docker Engine with the Docker Compose plugin. The harness selects only five allowlisted official PostgreSQL images, each pinned by immutable digest: majors 15–19. The default is PostgreSQL 19. The exact tags and digests live in [`images.mjs`](images.mjs); the accepted adapter target remains the broader `pg` support range recorded in the [support matrix](../../SUPPORT-MATRIX.md).

Install dependencies once from the repository root:

```bash
npm ci
```

Run the smoke suite on the default major or select another supported test major:

```bash
npm run test:integration
npm run test:integration -- --postgres-major=15
npm run test:integration -- --postgres-major 18
```

The runner accepts only majors 15, 16, 17, 18, and 19, and maps each value to a checked-in digest-pinned image. It starts the Compose service, waits for health, passes the selected expected major to the smoke test, and checks the server-reported major before fixture setup. It then removes the container and its data even when a test fails.

The service binds only to `127.0.0.1:55432`, uses a fixed test-only database/user/password, and keeps data on container tmpfs. Run one suite at a time; a process interruption can skip JavaScript cleanup, so use the teardown command below afterward.

For manual lifecycle control, start one selected image, run the smoke test with the same expected major, and tear down the project:

```bash
npm run test:integration:up -- --postgres-major=15
MSR_EXPECTED_POSTGRES_MAJOR=15 node --test test/integration/postgres-smoke.test.mjs
npm run test:integration:down
```

Change `15` consistently in the first two commands to another major from 15–19. The final command removes the Compose container and volumes. The database data directory is also mounted on container tmpfs, so it is not persisted as a Docker volume.

## Safety and fixtures

The harness creates its own PostgreSQL service with fixed test-only database, user, and password values. The test client pins the host, port, database, user, password, and TLS mode in `connection.mjs`; it does not read `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, or `PGPASSWORD` to select a connection. A safety guard rejects endpoint or credential overrides, and the smoke test verifies the database, user, and selected PostgreSQL major before creating data.

Each smoke-test run creates a uniquely named schema, inserts and reads a small fixture table, and drops the schema in `finally`. The runner then tears down the entire disposable service. The harness needs no application or production database credentials. A port conflict on 55432 causes service startup to fail rather than redirecting tests to another endpoint.

## Verified combinations and limits

Checked on 2026-12-11: all 15 combinations passed the smoke test using Node.js 22.24.0, 24.24.0, and 26.15.0 with PostgreSQL majors 15, 16, 17, 18, and 19. `npm test` passed 8/8 on each runtime. This records the combinations executed for issue #5, not automated CI coverage; CI configuration belongs to issue #6.

This harness verifies service isolation and fixture cleanup only. Add adapter behavior tests alongside the corresponding implementation; the repository does not yet implement PostgreSQL adapter behavior.
