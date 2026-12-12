---
name: msr-github-pr
description: Use when inspecting or updating MSR PostgreSQL issues and task pull requests, including labels, milestones, assignees, and Development links.
---

# MSR PostgreSQL GitHub issue and pull request workflow

Follow [AGENTS.md](../../../AGENTS.md). The helper implements the repeatable PR metadata and Development-link steps; do not recreate that logic manually.

## Before running the helper

1. From `/Users/vlavrynovychvendor/Workspace/personal/msr-postgres`, inspect the issue description and comments, state, assignee, labels, milestone, and linked PRs. Before every `gh` command, confirm `pwd` equals `git rev-parse --show-toplevel`. Check related issues for dependencies, overlap, and stale scope.
2. Confirm the target branch from the issue and release plan. A versioned milestone alone does not imply a release branch.
3. Confirm GitHub CLI authentication from the repository root with `gh auth status --hostname github.com`. Never print or paste tokens.
4. Ensure the task branch is pushed and the local checkout is clean and at the same commit as origin/head.
5. Prepare a PR body file explaining changes and validation. Do not include a closing keyword such as “Closes #<issue>”; the helper creates the Development relationship.

## Create or update a task PR

Only run after explicit user authorization:

~~~bash
node .agents/skills/msr-github-pr/scripts/manage-pr.mjs \
  --issue <issue-number> \
  --base <approved-target-branch> \
  --title "#<issue-number>: <imperative title>" \
  --body-file <path-to-pr-body>
~~~

The helper requires an explicit base branch, verifies the current repository is `migration-script-runner/msr-postgres`, verifies it runs from this checkout root, and refuses dirty or unpushed task branches and duplicate closed PRs. New PRs are created as drafts. It copies the issue's assignee, labels, and milestone to the PR, then links the issue through GitHub GraphQL's `addCloseIssueReferences` mutation and verifies the resulting PR metadata and Development relationship. Do not run this helper from another checkout or subdirectory.

The helper does not commit, push, merge, or close issues. Do not merge unless asked. Close an issue only after merge and a separate user request.
