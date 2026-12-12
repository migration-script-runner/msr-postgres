import assert from 'node:assert/strict';
import test from 'node:test';
import {
    EXPECTED_REPOSITORY,
    buildCreatePullRequestArgs,
    validateProjectRootPaths,
    validateRepositoryName
} from '../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs';

test('accepts the msr-postgres repository identity', () => {
    assert.equal(EXPECTED_REPOSITORY, 'migration-script-runner/msr-postgres');
    assert.doesNotThrow(() => validateRepositoryName('migration-script-runner/msr-postgres'));
});

test('rejects a different repository identity', () => {
    assert.throws(
        () => validateRepositoryName('migration-script-runner/msr-firebase'),
        /Expected migration-script-runner\/msr-postgres, received migration-script-runner\/msr-firebase/
    );
});

test('requires the process directory to be the repository root', () => {
    assert.doesNotThrow(() => validateProjectRootPaths('/repo', '/repo'));
    assert.throws(() => validateProjectRootPaths('/repo/.agents', '/repo'), /msr-postgres repository root/);
});

test('creates new pull requests as drafts and forwards issue metadata', () => {
    const args = buildCreatePullRequestArgs(
        'codex/issue-23-adapt-agent-skills',
        'main',
        {title: '#23: Adapt agent skills', bodyFile: '/tmp/pr.md'},
        'v1.0.0',
        ['vlavrynovych'],
        ['enhancement']
    );

    assert.deepEqual(args, [
        'pr', 'create', '--draft', '--head', 'codex/issue-23-adapt-agent-skills', '--base', 'main',
        '--title', '#23: Adapt agent skills', '--body-file', '/tmp/pr.md',
        '--milestone', 'v1.0.0', '--assignee', 'vlavrynovych', '--label', 'enhancement'
    ]);
});
