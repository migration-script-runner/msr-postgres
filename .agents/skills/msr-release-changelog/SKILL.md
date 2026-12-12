---
name: msr-release-changelog
description: Use when updating MSR PostgreSQL changelog or release-migration guidance.
---

# MSR PostgreSQL changelog and migration guidance

Follow [AGENTS.md](../../../AGENTS.md) and coordinate with [issue #10](https://github.com/migration-script-runner/msr-postgres/issues/10), which owns v1.0.0 documentation and changelog work. This repository has no `docs/version-migration/` policy or documentation site. Treat issues, merged PRs, code, package metadata, tags, and published releases as evidence.

## Scope and accuracy

- Issue #10 covers the root changelog. Before adding a migration guide, verify whether pre-release users or API changes need one; do not infer an upgrade path from another adapter.
- Before editing, verify the target package version, published release state, and merged changes included in the release.
- Summarize only traceable changes. Do not invent dates, breaking changes, compatibility claims, or issue links.
- Maintain the root `CHANGELOG.md` as the release history. Do not describe an unpublished version as published, even when a draft release exists.

## Migration guidance

- If a migration guide is justified, place it where issue #10 and the maintainer agree; no docs navigation convention exists yet.
- Verify examples against current public exports and package/runtime requirements.
- Keep historical release notes accurate for their original versions; do not describe an unpublished package as released.

## Verify

Run `git diff --check` and inspect changed local links. No documentation build script exists. Do not stage, commit, or push unless explicitly requested.
