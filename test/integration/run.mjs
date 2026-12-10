import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const composeArgs = [
  'compose',
  '--project-name',
  'msr-postgres-integration',
  '--file',
  'test/integration/compose.yaml'
];
const integrationTests = readdirSync('test/integration')
  .filter((file) => file.endsWith('.test.mjs'))
  .sort()
  .map((file) => `test/integration/${file}`);

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

let exitCode = 1;

try {
  const startCode = run('docker', [
    ...composeArgs,
    'up',
    '--detach',
    '--wait',
    '--wait-timeout',
    '60'
  ]);

  if (startCode === 0) {
    exitCode = run(process.execPath, ['--test', ...integrationTests]);
  } else {
    exitCode = startCode;
  }
} catch (error) {
  process.stderr.write(`Could not run the PostgreSQL integration suite: ${error.message}\n`);
} finally {
  try {
    const cleanupCode = run('docker', [...composeArgs, 'down', '--volumes', '--remove-orphans']);
    if (cleanupCode !== 0) {
      process.stderr.write('Could not fully remove the PostgreSQL integration service. Run npm run test:integration:down.\n');
      exitCode = 1;
    }
  } catch (error) {
    process.stderr.write(`Could not remove the PostgreSQL integration service: ${error.message}\n`);
    exitCode = 1;
  }
}

process.exitCode = exitCode;
