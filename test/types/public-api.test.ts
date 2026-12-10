import { Config, type IDB, type IRunnerOptions } from '@migration-script-runner/core';
import type { PostgresRunnerOptions } from '@migration-script-runner/postgres';

interface TestDatabase extends IDB {
  ping(): Promise<void>;
}

class TestConfig extends Config {
  endpoint?: string;
}

const coreOptions: IRunnerOptions<TestDatabase, TestConfig> = {
  config: new TestConfig(),
};

const postgresOptions: PostgresRunnerOptions<TestDatabase, TestConfig> = coreOptions;
const roundTrip: IRunnerOptions<TestDatabase, TestConfig> = postgresOptions;

void roundTrip;
