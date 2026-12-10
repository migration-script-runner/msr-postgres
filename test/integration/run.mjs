import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { DEFAULT_POSTGRES_MAJOR, POSTGRES_IMAGES, parsePostgresMajor } from './images.mjs';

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

function parseOptions(args) {
  let mode = 'test';
  let postgresMajor = DEFAULT_POSTGRES_MAJOR;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--up' || arg === '--down') {
      if (mode !== 'test') {
        throw new TypeError('Choose only one lifecycle mode: --up or --down.');
      }
      mode = arg.slice(2);
    } else if (arg === '--postgres-major') {
      postgresMajor = parsePostgresMajor(args[index + 1]);
      index += 1;
    } else if (arg.startsWith('--postgres-major=')) {
      postgresMajor = parsePostgresMajor(arg.slice('--postgres-major='.length));
    } else {
      throw new TypeError(`Unknown integration test option: ${arg}`);
    }
  }

  return { mode, postgresMajor };
}

function run(command, args, env) {
  const result = spawnSync(command, args, { stdio: 'inherit', env });
  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

function main(args) {
  let options;
  try {
    options = parseOptions(args);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    return 2;
  }

  const composeEnv = {
    ...process.env,
    MSR_POSTGRES_TEST_IMAGE: POSTGRES_IMAGES[options.postgresMajor]
  };

  if (options.mode === 'down') {
    return run('docker', [...composeArgs, 'down', '--volumes', '--remove-orphans'], composeEnv);
  }

  if (options.mode === 'up') {
    return run('docker', [
      ...composeArgs,
      'up',
      '--detach',
      '--wait',
      '--wait-timeout',
      '60'
    ], composeEnv);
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
    ], composeEnv);

    if (startCode === 0) {
      const testEnv = { ...process.env, MSR_EXPECTED_POSTGRES_MAJOR: String(options.postgresMajor) };
      exitCode = run(process.execPath, ['--test', ...integrationTests], testEnv);
    } else {
      exitCode = startCode;
    }
  } catch (error) {
    process.stderr.write(`Could not run the PostgreSQL integration suite: ${error.message}\n`);
  } finally {
    try {
      const cleanupCode = run('docker', [...composeArgs, 'down', '--volumes', '--remove-orphans'], composeEnv);
      if (cleanupCode !== 0) {
        process.stderr.write('Could not fully remove the PostgreSQL integration service. Run npm run test:integration:down.\n');
        exitCode = 1;
      }
    } catch (error) {
      process.stderr.write(`Could not remove the PostgreSQL integration service: ${error.message}\n`);
      exitCode = 1;
    }
  }

  return exitCode;
}

process.exitCode = main(process.argv.slice(2));
