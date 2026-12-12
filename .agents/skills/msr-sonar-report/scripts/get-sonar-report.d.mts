export const DEFAULT_PAGE_SIZE: number;

export function buildSonarIssueSearchUrl(
    projectKey: string,
    organization: string,
    pullRequestNumber: number,
    page: number,
    pageSize: number
): URL;

export function parseArguments(
    args: string[],
    environment?: NodeJS.ProcessEnv
): {
    pullRequestNumber: number;
    projectKey: string;
    organization: string;
    pageSize: number;
    format: string;
    outputPath?: string;
};
