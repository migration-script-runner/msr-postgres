import assert from 'node:assert/strict';
import test from 'node:test';
import { supportsTrustedPublishing } from '../../.github/scripts/validate-npm-oidc.mjs';

test('accepts the npm trusted publishing minimum and newer major versions', () => {
  assert.equal(supportsTrustedPublishing('11.5.1'), true);
  assert.equal(supportsTrustedPublishing('11.21.3'), true);
  assert.equal(supportsTrustedPublishing('12.0.0'), true);
});

test('rejects npm versions below the trusted publishing minimum', () => {
  assert.equal(supportsTrustedPublishing('10.9.9'), false);
  assert.equal(supportsTrustedPublishing('11.5.0'), false);
  assert.equal(supportsTrustedPublishing('11.4.99'), false);
});

test('rejects values that are not stable semantic versions', () => {
  assert.equal(supportsTrustedPublishing(undefined), false);
  assert.equal(supportsTrustedPublishing('11.5.1-beta.0'), false);
});
