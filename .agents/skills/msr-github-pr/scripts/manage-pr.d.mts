export const EXPECTED_REPOSITORY: string;

export function validateProjectRootPaths(currentDirectory: string, repositoryRoot: string): void;
export function validateRepositoryName(repository: string): void;
export function buildCreatePullRequestArgs(
    head: string,
    base: string,
    input: { title: string; bodyFile: string },
    milestoneTitle: string | undefined,
    assignees: string[],
    labels: string[]
): string[];
