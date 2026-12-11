#!/usr/bin/env node
import { createCLI } from '@migration-script-runner/core';
import type { Command } from 'commander';
import { PostgresConfig } from './config/PostgresConfig';
import { PostgresDatabase } from './database/PostgresDatabase';
import { PostgresRunner } from './PostgresRunner';
import { getPackageVersion } from './util/packageVersion';

/** Create the standard MSR CLI with PostgreSQL connection flags.
 * @returns Commander program for the PostgreSQL migration command.
 * @example `createPostgresCLI().parseAsync(process.argv);`
 */
export function createPostgresCLI(): Command {
  const program = createCLI<PostgresDatabase, PostgresRunner, PostgresConfig>({
    name: 'msr-postgres',
    description: 'Run MSR migrations against PostgreSQL',
    version: getPackageVersion(),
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
  removeUnsupportedCoreSurface(program);
  return program;
}

function removeUnsupportedCoreSurface(command: Command): void {
  const unsupportedCommands = new Set(['backup', 'lock:status', 'lock:release']);
  const supportedCommands = command.commands.filter((child) => !unsupportedCommands.has(child.name()));
  Object.defineProperty(command, 'commands', { value: supportedCommands });

  const supportedOptions = command.options.filter((option) => option.long !== '--backup-mode' && option.long !== '--no-lock');
  Object.defineProperty(command, 'options', { value: supportedOptions });
}

if (require.main === module) {
  const program = createPostgresCLI();
  void program.parseAsync(process.argv).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown CLI error';
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
