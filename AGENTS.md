# Agent Guidance

## Project and verified state

- This repository is the PostgreSQL adapter project for Migration Script Runner (MSR).
- The current checkout has npm package metadata, strict TypeScript and ESLint configurations, a PostgreSQL Core runner/config/handler, `pg` connection and per-migration transaction support, SQL history storage, and Core CLI integration. It has package/type/safety/unit tests, a Docker Compose PostgreSQL 15–19 integration harness plus an opt-in PostgreSQL 8.4 legacy smoke, and GitHub Actions workflows. There is no documentation site; the README and integration README are the current user guides. Recheck the repository before relying on this inventory as work progresses.
- The package is versioned `1.0.0` but has not been published. The adapter does not implement backup/restore or migration locking; do not infer those capabilities from Core's generic interfaces or CLI commands.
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
