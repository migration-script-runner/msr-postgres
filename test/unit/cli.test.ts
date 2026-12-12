import { assert, expect } from 'chai';
import { spawnSync } from 'node:child_process';
import { it as test } from 'mocha';
import { Command } from 'commander';
import { createPostgresCLI, runPostgresCLI } from '../../src/cli';
import { PostgresRunner } from '../../src/PostgresRunner';
import { PostgresConfig } from '../../src/config/PostgresConfig';

test('PostgreSQL CLI exposes Core commands and adapter connection flags', () => {
  const result = spawnSync(process.execPath, ['dist/cli.js', '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /migrate/);
  assert.match(result.stdout, /--connection-string <uri>/);
  assert.match(result.stdout, /--schema <name>/);
  expect(result.stdout).not.to.match(/backup|lock:status|lock:release|--backup-mode|--no-lock/i);
});

test('PostgreSQL CLI reports the package version', () => {
  const result = spawnSync(process.execPath, ['dist/cli.js', '--version'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^1\.0\.0\s*$/);
});

test('PostgreSQL CLI reports invalid command-line arguments with a nonzero exit', () => {
  const result = spawnSync(process.execPath, ['dist/cli.js', '--not-a-real-option'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unknown option/i);
});

test('PostgreSQL CLI maps optional adapter flags and creates its runner from resolved config', async () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(PostgresRunner, 'getInstance');
  const exitSignal = new Error('captured exit');
  const originalExit = process.exit;
  const createdConfigs: PostgresConfig[] = [];
  const fakeRunner = Object.assign(Object.create(PostgresRunner.prototype), {
    migrate: async () => ({ success: true, executed: [] })
  }) as PostgresRunner;

  Object.defineProperty(PostgresRunner, 'getInstance', {
    configurable: true,
    value: async (options: { config: PostgresConfig }) => {
      createdConfigs.push(options.config);
      return fakeRunner;
    }
  });
  process.exit = (() => { throw exitSignal; }) as typeof process.exit;

  try {
    for (const args of [
      ['node', 'msr-postgres', 'migrate', '--connection-string', 'postgres://test', '--schema', 'app'],
      ['node', 'msr-postgres', 'migrate']
    ]) {
      try {
        await createPostgresCLI().parseAsync(args);
      } catch (error) {
        assert.equal(error, exitSignal);
      }
    }
  } finally {
    process.exit = originalExit;
    if (originalDescriptor) Object.defineProperty(PostgresRunner, 'getInstance', originalDescriptor);
  }

  assert.equal(createdConfigs.length, 2);
  assert.equal(createdConfigs[0].connection.connectionString, 'postgres://test');
  assert.equal(createdConfigs[0].schema, 'app');
  assert.ok(createdConfigs[1] instanceof PostgresConfig);
  assert.equal(createdConfigs[1].schema, undefined);
});

test('PostgreSQL CLI builds its default program and uses process argv', async () => {
  const originalArgv = process.argv;
  const originalStdoutWrite = process.stdout.write;
  const originalStderrWrite = process.stderr.write;
  const originalExit = process.exit;
  const originalExitCode = process.exitCode;
  const exitSignal = new Error('captured help exit');
  let output = '';
  let errorOutput = '';

  process.argv = ['node', 'msr-postgres', '--help'];
  process.stdout.write = (chunk) => { output += String(chunk); return true; };
  process.stderr.write = (chunk) => { errorOutput += String(chunk); return true; };
  process.exit = (() => { throw exitSignal; }) as typeof process.exit;

  try {
    process.exitCode = 0;
    await runPostgresCLI();
    assert.equal(process.exitCode, 1);
  } finally {
    process.argv = originalArgv;
    process.stdout.write = originalStdoutWrite;
    process.stderr.write = originalStderrWrite;
    process.exit = originalExit;
    process.exitCode = originalExitCode;
  }

  assert.match(output, /migrate/);
  expect(output).not.to.match(/backup|lock:status|lock:release|--backup-mode|--no-lock/i);
  assert.equal(errorOutput, 'captured help exit\n');
});



test('PostgreSQL CLI startup handler reports Error and non-Error failures', async () => {
  const originalWrite = process.stderr.write;
  const originalExitCode = process.exitCode;
  const messages: string[] = [];
  const successfulProgram = Object.create(Command.prototype) as Command;
  const fakeProgram = Object.create(Command.prototype) as Command;
  const fakeNonErrorProgram = Object.create(Command.prototype) as Command;
  successfulProgram.parseAsync = async () => successfulProgram;
  fakeProgram.parseAsync = async () => { throw new Error('startup failed'); };
  fakeNonErrorProgram.parseAsync = async () => Promise.reject('startup failed');

  try {
    process.stderr.write = (message) => { messages.push(String(message)); return true; };
    process.exitCode = 0;
    await runPostgresCLI([], successfulProgram);
    assert.equal(process.exitCode, 0);
    assert.deepEqual(messages, []);
    await runPostgresCLI([], fakeProgram);
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
    await runPostgresCLI([], fakeNonErrorProgram);
    assert.equal(process.exitCode, 1);
    assert.deepEqual(messages, ['startup failed\n', 'Unknown CLI error\n']);
  } finally {
    process.stderr.write = originalWrite;
    process.exitCode = originalExitCode;
  }
});
