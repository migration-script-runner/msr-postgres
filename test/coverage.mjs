import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const unitTests = readdirSync('test')
  .filter((file) => file.endsWith('.test.mjs'))
  .sort()
  .map((file) => `test/${file}`);

function run(args) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const unitStatus = run(['--test', ...unitTests]);
if (unitStatus !== 0) {
  process.exitCode = unitStatus;
} else {
  process.exitCode = run(['test/integration/run.mjs']);
}
