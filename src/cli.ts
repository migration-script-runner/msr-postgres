#!/usr/bin/env node
import { createCLI } from '@migration-script-runner/core';
import type { Command } from 'commander';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PostgresConfig } from './config/PostgresConfig';
import { PostgresDatabase } from './database/PostgresDatabase';
import { PostgresRunner } from './PostgresRunner';

/** Create the standard MSR CLI with PostgreSQL connection flags.
 * @returns Commander program for the PostgreSQL migration command.
 * @example `createPostgresCLI().parseAsync(process.argv);`
 */
export function createPostgresCLI(): Command {
  const program = createCLI<PostgresDatabase, PostgresRunner, PostgresConfig>({
    name: 'msr-postgres',
    description: 'Run MSR migrations against PostgreSQL',
    version: readPackageVersion(),
    config: new PostgresConfig(),
    addCustomOptions(program) {
      program.option('--connection-string <uri>', 'PostgreSQL connection URI');
      program.option('--schema <name>', 'Existing PostgreSQL schema for migration history');
    },
    extendFlags(config, flags) {
      const connectionString = flags.connectionString;
      if (typeof connectionString === 'string') config.connection.connectionString = connectionString;
      const schema = flags.schema;
      if (typeof schema === 'string') config.schema = schema;
    },
    async createRunner(config) {
      return PostgresRunner.getInstance({ config });
    },
  });
  return program;
}

function readPackageVersion(): string {
  const packageJson = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8')) as { version: string };
  return packageJson.version;
}

if (require.main === module) {
  const program = createPostgresCLI();
  void program.parseAsync(process.argv).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown CLI error';
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
