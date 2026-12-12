import assert from 'node:assert/strict';
import test from 'node:test';
import {
    buildSonarIssueSearchUrl,
    parseArguments
} from '../../.agents/skills/msr-sonar-report/scripts/get-sonar-report.mjs';

test('requires explicit SonarCloud project and organization identifiers', () => {
    assert.throws(
        () => parseArguments(['--pr', '23'], {}),
        /Provide the SonarCloud project key with --project or SONAR_PROJECT_KEY/
    );
    assert.throws(
        () => parseArguments(['--pr', '23', '--project', 'verified_project'], {}),
        /Provide the SonarCloud organization key with --organization or SONAR_ORGANIZATION/
    );
});

test('accepts explicit identifiers or confirmed environment configuration', () => {
    const explicit = parseArguments([
        '--pr', '23', '--project', 'verified_project', '--organization', 'verified_org'
    ], {});
    const configured = parseArguments(['--pr', '23'], {
        SONAR_PROJECT_KEY: 'configured_project',
        SONAR_ORGANIZATION: 'configured_org'
    });

    assert.equal(explicit.projectKey, 'verified_project');
    assert.equal(explicit.organization, 'verified_org');
    assert.equal(configured.projectKey, 'configured_project');
    assert.equal(configured.organization, 'configured_org');
});

test('uses only the explicit project and organization in report requests', () => {
    const url = buildSonarIssueSearchUrl('verified_project', 'verified_org', 23, 1, 50);

    assert.equal(url.searchParams.get('componentKeys'), 'verified_project');
    assert.equal(url.searchParams.get('organization'), 'verified_org');
    assert.equal(url.searchParams.get('pullRequest'), '23');
});
