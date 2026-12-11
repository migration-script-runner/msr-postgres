import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { runPostgresCLI } from '../dist/cli.js';

test('PostgreSQL CLI exposes Core commands and adapter connection flags', () => {
  const result = spawnSync(process.execPath, ['dist/cli.js', '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /migrate/);
  assert.match(result.stdout, /--connection-string <uri>/);
  assert.match(result.stdout, /--schema <name>/);
  assert.doesNotMatch(result.stdout, /backup|lock:status|lock:release|--backup-mode|--no-lock/i);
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

test('PostgreSQL CLI startup handler reports Error and non-Error failures', async () => {
  const originalWrite = process.stderr.write;
  const originalExitCode = process.exitCode;
  const messages = [];

  try {
    process.stderr.write = (message) => { messages.push(String(message)); return true; };
    process.exitCode = 0;
    await runPostgresCLI([], { parseAsync: async () => { throw new Error('startup failed'); } });
    assert.equal(process.exitCode, 1);
    process.exitCode = 0;
    await runPostgresCLI([], { parseAsync: () => Promise.reject('startup failed') });
    assert.equal(process.exitCode, 1);
    assert.deepEqual(messages, ['startup failed\n', 'Unknown CLI error\n']);
  } finally {
    process.stderr.write = originalWrite;
    process.exitCode = originalExitCode;
  }
});
