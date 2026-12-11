import type { IDB, IRunnerOptions } from '@migration-script-runner/core';
import { PostgresConfig, type PostgresRunnerOptions } from '@migration-script-runner/postgres';

interface TestDatabase extends IDB {
  ping(): Promise<void>;
}

class TestConfig extends PostgresConfig {
  endpoint?: string;
}

const coreOptions: IRunnerOptions<TestDatabase, TestConfig> = {
  config: new TestConfig(),
};

const postgresOptions: PostgresRunnerOptions<TestDatabase, TestConfig> = coreOptions;
const roundTrip: IRunnerOptions<TestDatabase, TestConfig> = postgresOptions;

void roundTrip;
