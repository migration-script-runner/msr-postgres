# Agent Guidance

## Project and verified state

- This repository is the PostgreSQL adapter project for Migration Script Runner (MSR).
- The current checkout has npm package metadata, strict TypeScript and ESLint configurations, a Core-compatible `PostgresRunnerOptions` type alias, package/type/safety tests, and a Docker Compose PostgreSQL 15–19 integration smoke harness plus an opt-in PostgreSQL 8.4 legacy smoke. The legacy image uses an archived Docker manifest and may not run with modern container engines. It has no PostgreSQL adapter connection or migration implementation, adapter behavior tests, CI workflows, or documentation site. Recheck the repository before relying on this inventory as work progresses.
- Treat the adapter description as the project goal, not as evidence that an installable package, migration command, public API, or database feature is available.
- Use checked-in files as the source of truth. Verify package details, runtime requirements, commands, APIs, workflows, test thresholds, documentation structure, and release status before describing or changing them. If the supporting files are absent, say that the detail is not established rather than inferring it from another repository.

## Change guidance

- Keep changes within the requested scope and preserve unrelated work.
- Keep the README aligned with verified repository state. Clearly distinguish project goals from implemented and usable behavior.
- For implementation changes, add or update tests for the changed behavior and update documentation that explains the affected user-facing behavior.
- Do not claim test coverage, compatibility, or release readiness without current evidence. Use only commands and thresholds defined by this repository.
- Before applying a skill in `.agents/skills/`, read it and confirm that its procedure fits this repository and task. Do not assume examples or paths from another project apply here.

## Git workflow

- Run every `gh` command only from this repository's root. Before each use, confirm that `pwd` matches `git rev-parse --show-toplevel`; do not run `gh` from another checkout or directory.
- Stage, commit, and push only when explicitly requested. Treat each as a separate operation; authorization for one does not authorize the others.
- Stage only files covered by the request and leave unrelated work untouched.
