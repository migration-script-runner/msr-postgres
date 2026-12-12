import { assert } from 'chai';

type PullRequestHelper = typeof import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs', {
    with: { 'resolution-mode': 'import' }
});
type SonarHelper = typeof import('../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs', {
    with: { 'resolution-mode': 'import' }
});

let pullRequestHelper: PullRequestHelper;
let sonarHelper: SonarHelper;

describe('agent skill helpers', () => {
    before(async () => {
        pullRequestHelper = await import('../../.agents/skills/msr-github-pr/scripts/manage-pr.mjs');
        sonarHelper = await import('../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs');
    });

    describe('GitHub pull request helper', () => {
        it('accepts the msr-postgres repository identity', () => {
            assert.equal(pullRequestHelper.EXPECTED_REPOSITORY, 'migration-script-runner/msr-postgres');
            assert.doesNotThrow(() => pullRequestHelper.validateRepositoryName('migration-script-runner/msr-postgres'));
        });

        it('rejects a different repository identity', () => {
            assert.throws(
                () => pullRequestHelper.validateRepositoryName('migration-script-runner/msr-firebase'),
                /Expected migration-script-runner\/msr-postgres, received migration-script-runner\/msr-firebase/
            );
        });

        it('requires the process directory to be the repository root', () => {
            assert.doesNotThrow(() => pullRequestHelper.validateProjectRootPaths('/repo', '/repo'));
            assert.throws(
                () => pullRequestHelper.validateProjectRootPaths('/repo/.agents', '/repo'),
                /msr-postgres repository root/
            );
        });

        it('creates new pull requests as drafts and forwards issue metadata', () => {
            const args = pullRequestHelper.buildCreatePullRequestArgs(
                'codex/issue-23-adapt-agent-skills',
                'main',
                { title: '#23: Adapt agent skills', bodyFile: '/tmp/pr.md' },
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
    });

    describe('SonarCloud report helper', () => {
        it('requires explicit project and organization identifiers', () => {
            assert.throws(
                () => sonarHelper.parseArguments(['--pr', '23'], {}),
                /Provide the SonarCloud project key with --project or SONAR_PROJECT_KEY/
            );
            assert.throws(
                () => sonarHelper.parseArguments(['--pr', '23', '--project', 'verified_project'], {}),
                /Provide the SonarCloud organization key with --organization or SONAR_ORGANIZATION/
            );
        });

        it('accepts explicit identifiers or confirmed environment configuration', () => {
            const explicit = sonarHelper.parseArguments([
                '--pr', '23', '--project', 'verified_project', '--organization', 'verified_org'
            ], {});
            const configured = sonarHelper.parseArguments(['--pr', '23'], {
                SONAR_PROJECT_KEY: 'configured_project',
                SONAR_ORGANIZATION: 'configured_org'
            });

            assert.equal(explicit.projectKey, 'verified_project');
            assert.equal(explicit.organization, 'verified_org');
            assert.equal(configured.projectKey, 'configured_project');
            assert.equal(configured.organization, 'configured_org');
        });

        it('uses only explicit project and organization identifiers in report requests', () => {
            const url = sonarHelper.buildSonarIssueSearchUrl('verified_project', 'verified_org', 23, 1, 50);

            assert.equal(url.searchParams.get('componentKeys'), 'verified_project');
            assert.equal(url.searchParams.get('organization'), 'verified_org');
            assert.equal(url.searchParams.get('pullRequest'), '23');
        });
    });
});
