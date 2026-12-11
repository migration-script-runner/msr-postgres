import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const lockfile = JSON.parse(readFileSync(new URL('../../package-lock.json', import.meta.url), 'utf8'));
const compilerConfig = JSON.parse(readFileSync(new URL('../../tsconfig.json', import.meta.url), 'utf8'));
const typeTestConfig = JSON.parse(readFileSync(new URL('../../tsconfig.type-tests.json', import.meta.url), 'utf8'));
const localNodeVersion = readFileSync(new URL('../../.nvmrc', import.meta.url), 'utf8').trim();

test('package identity and repository metadata match msr-postgres', () => {
  assert.equal(manifest.name, '@migration-script-runner/postgres');
  assert.equal(manifest.version, '1.0.0');
  assert.equal(manifest.private, undefined);
  assert.deepEqual(manifest.files, ['dist', 'LICENSE', 'README.md']);
  assert.equal(localNodeVersion, '22');
  assert.equal(lockfile.version, manifest.version);
  assert.equal(lockfile.packages[''].version, manifest.version);
  assert.equal(manifest.type, 'commonjs');
  assert.equal(manifest.main, manifest.exports['.'].require);
  assert.equal(manifest.types, manifest.exports['.'].types);
  assert.equal(manifest.exports['./package.json'], './package.json');
  assert.deepEqual(manifest.publishConfig, { access: 'public', provenance: true });
  assert.equal(existsSync(new URL(`../../${manifest.main}`, import.meta.url)), true);
  assert.equal(existsSync(new URL(`../../${manifest.types}`, import.meta.url)), true);
  assert.equal(manifest.repository.url, 'https://github.com/migration-script-runner/msr-postgres.git');
  assert.equal(manifest.bugs.url, 'https://github.com/migration-script-runner/msr-postgres/issues');
  assert.equal(manifest.license, 'SEE LICENSE IN LICENSE');
});

test('runtime dependencies and Node LTS support match the lockfile root', () => {
  assert.deepEqual(manifest.engines, { node: '^22.12.0 || ^24.0.0 || ^26.0.0' });
  assert.equal(manifest.scripts.clean.length > 0, true);
  assert.equal(manifest.scripts.build.includes('npm run clean'), true);
  assert.equal(manifest.scripts.lint, 'eslint src');
  assert.equal(manifest.scripts.typecheck, 'tsc --noEmit -p tsconfig.type-tests.json');
  assert.equal(manifest.scripts['test:scripts'], 'node --test test/scripts/*.test.mjs');
  assert.equal(manifest.scripts['test:unit'], 'mocha --config .mocharc.json');
  assert.equal(manifest.scripts['test:integration'], 'node test/integration/run.mjs');
  assert.equal(manifest.scripts['test:coverage:unit'], 'nyc --silent mocha --config .mocharc.json');
  assert.equal(manifest.scripts['test:coverage:integration'], 'node test/integration/run.mjs --coverage');
  assert.equal(manifest.scripts['test:coverage'].includes('nyc report'), true);
  assert.equal(manifest.scripts['test:coverage:strict'].includes('nyc check-coverage'), true);
  assert.equal(manifest.scripts['test:integration:legacy'], 'node test/integration/run.mjs --postgres-version=8.4');
  assert.equal(manifest.scripts['test:integration:up'], 'node test/integration/run.mjs --up');
  assert.equal(manifest.scripts['test:integration:down'], 'node test/integration/run.mjs --down');
  assert.deepEqual(manifest.dependencies, {
    '@migration-script-runner/core': '^1.0.0',
    pg: '^8.23.1'
  });
  assert.deepEqual(lockfile.packages[''].dependencies, manifest.dependencies);
  assert.deepEqual(lockfile.packages[''].engines, manifest.engines);
});

test('TypeScript uses strict Node module settings and emits declarations to dist', () => {
  assert.equal(compilerConfig.compilerOptions.strict, true);
  assert.equal(compilerConfig.compilerOptions.module, 'Node16');
  assert.equal(compilerConfig.compilerOptions.moduleResolution, 'Node16');
  assert.equal(compilerConfig.compilerOptions.declaration, true);
  assert.equal(compilerConfig.compilerOptions.outDir, 'dist');
  assert.deepEqual(compilerConfig.include, ['src/**/*.ts']);
  assert.deepEqual(typeTestConfig.include, ['src/**/*.ts', 'test/**/*.ts']);
});
