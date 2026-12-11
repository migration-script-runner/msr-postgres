import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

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
