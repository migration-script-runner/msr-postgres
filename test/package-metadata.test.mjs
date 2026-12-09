import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const lockfile = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const compilerConfig = JSON.parse(readFileSync(new URL('../tsconfig.json', import.meta.url), 'utf8'));

test('package identity and repository metadata match msr-postgres', () => {
  assert.equal(manifest.name, '@migration-script-runner/postgres');
  assert.equal(manifest.version, '1.0.0');
  assert.equal(manifest.private, undefined);
  assert.equal(lockfile.version, manifest.version);
  assert.equal(lockfile.packages[''].version, manifest.version);
  assert.equal(manifest.type, 'commonjs');
  assert.equal(manifest.main, manifest.exports['.'].require);
  assert.equal(manifest.types, manifest.exports['.'].types);
  assert.equal(existsSync(new URL(`../${manifest.main}`, import.meta.url)), true);
  assert.equal(existsSync(new URL(`../${manifest.types}`, import.meta.url)), true);
  assert.equal(manifest.repository.url, 'https://github.com/migration-script-runner/msr-postgres.git');
  assert.equal(manifest.bugs.url, 'https://github.com/migration-script-runner/msr-postgres/issues');
  assert.equal(manifest.license, 'SEE LICENSE IN LICENSE');
});

test('runtime dependencies and Node LTS support match the lockfile root', () => {
  assert.deepEqual(manifest.engines, { node: '^22.0.0 || ^24.0.0 || ^26.0.0' });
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
});
