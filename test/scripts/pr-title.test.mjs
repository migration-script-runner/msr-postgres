import assert from 'node:assert/strict';
import test from 'node:test';
import { isDependabotAuthor, validatePullRequestTitle } from '../../.github/scripts/validate-pr-title.mjs';

test('accepts issue-linked imperative PR titles', () => {
  assert.equal(validatePullRequestTitle('#6: Add GitHub Actions workflows'), true);
});

test('rejects titles without an issue reference or imperative title text', () => {
  assert.equal(validatePullRequestTitle('Add GitHub Actions workflows'), false);
  assert.equal(validatePullRequestTitle('#0: Add workflows'), false);
  assert.equal(validatePullRequestTitle('#6: a lowercase title'), false);
  assert.equal(validatePullRequestTitle('#6:'), false);
});

test('rejects non-string and overlong titles', () => {
  assert.equal(validatePullRequestTitle(undefined), false);
  assert.equal(validatePullRequestTitle(`#6: ${'a'.repeat(254)}`), false);
});

test('exempts only Dependabot from the human title convention', () => {
  assert.equal(isDependabotAuthor('dependabot[bot]'), true);
  assert.equal(isDependabotAuthor('vlavrynovych'), false);
});
