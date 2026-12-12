---
name: msr-docs-maintenance
description: Use when changing MSR PostgreSQL user or contributor documentation and coordinating updates across the README, integration guidance, support matrix, coverage policy, changelog, or release notes.
---

# MSR PostgreSQL documentation maintenance

Use this skill to locate the right documentation and keep it aligned with the repository's verified behavior. Follow [AGENTS.md](../../../AGENTS.md) and make only the documentation changes relevant to the request.

## Documentation map

- `README.md` is the current user entry point for installation status, supported use, migration behavior, public API, and development checks.
- `test/integration/README.md` documents the disposable PostgreSQL service, manual lifecycle, tested PostgreSQL/Node combinations, and legacy smoke limitations.
- `SUPPORT-MATRIX.md` records product support decisions and their evidence. `COVERAGE.md` records coverage policy and current measured results. `CONTRIBUTING.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md` describe repository contribution and community policies.
- There is currently no `docs/` site, `CHANGELOG.md`, or documentation build/link-check command. Issue [#10](https://github.com/migration-script-runner/msr-postgres/issues/10) owns the v1.0.0 user documentation and changelog work; coordinate with its scope and do not create a docs site or claim a migration guide is required without evidence.
- `.github/workflows/` defines repository automation. Describe only workflows and commands present in the checkout; avoid presenting internal maintenance details as product features unless requested.

## Choose the affected pages

First identify the user or maintainer action changed, then follow it to the page that explains that action. Examples:

- Connection or CLI behavior: check the README usage examples and integration guidance when setup or test lifecycle instructions change.
- Public API or migration behavior: check exported types, JSDoc, and README examples. Add migration guidance only when verified pre-release changes or affected users make it necessary.
- CI workflow changes: update existing contributor guidance only when its commands or guarantees change; do not refer to a nonexistent docs CI guide.
- Release preparation: coordinate README and changelog updates with issue #10 and verify all claims against merged code, package metadata, and the support matrix.

Do not edit every page in the map by default. Preserve accurate content and update only pages whose instructions or links are affected.

## Verify content and navigation

- Check implementation, public types, package scripts, workflow triggers, merged PRs, and issue scope before making claims.
- Keep examples executable in principle: initialize required variables, use current exports and option names, and match documented configuration precedence.
- Verify relative file links against the repository tree. Do not add Jekyll front matter or navigation conventions; no site generator is configured.
- For release and migration text, use [CHANGELOG and migration guides](../msr-release-changelog/SKILL.md). For a GitHub draft release, use [GitHub Release notes](../msr-github-release-notes/SKILL.md); changing a draft does not authorize publishing it or creating a tag.
- Run `git diff --check` and validate changed local links. There is no docs build command. Run `npm test` when documentation changes affect executable examples, scripts, or test behavior, or when the task asks for it.
