# Agent Guidance

## Project and verified state

- This repository is the PostgreSQL adapter project for Migration Script Runner (MSR).
- The current checkout has npm package metadata, strict TypeScript and ESLint configurations, a PostgreSQL Core runner/config/handler, `pg` connection and per-migration transaction support, SQL history storage, and Core CLI integration. Primary unit and integration suites use TypeScript with Mocha/Chai; separate package/workflow-script checks use Node's built-in test runner. A Docker Compose PostgreSQL 15–19 integration harness plus an opt-in PostgreSQL 8.4 legacy smoke, an nyc coverage report, a local 100% pre-commit gate, and GitHub Actions are present. There is no documentation site; the README and integration README are the user guides, and `COVERAGE.md` records the coverage policy. Recheck the repository before relying on this inventory as work progresses.
- The package is versioned `1.0.0` but has not been published. The adapter does not implement backup/restore or migration locking; do not infer those capabilities from Core's generic interfaces or CLI commands.
- Use checked-in files as the source of truth. Verify package details, runtime requirements, commands, APIs, workflows, test thresholds, documentation structure, and release status before describing or changing them. If the supporting files are absent, say that the detail is not established rather than inferring it from another repository.

## Change guidance

- Keep changes within the requested scope and preserve unrelated work.
- Keep the README aligned with verified repository state. Clearly distinguish project goals from implemented and usable behavior.
- For implementation changes, add or update tests for the changed behavior and update documentation that explains the affected user-facing behavior.
- Do not claim test coverage, compatibility, or release readiness without current evidence. Use only commands and thresholds defined by this repository.
- `npm test` runs lint, a clean build, type checks, JavaScript repository-script tests, TypeScript/Mocha unit tests, and the disposable PostgreSQL integration suite. `npm run test:coverage` generates combined nyc/LCOV coverage from unit and PostgreSQL 19 integration tests. The local Husky pre-commit hook runs those checks and enforces 100% statements, branches, functions, and lines. GitHub Actions reports combined coverage in the Node 22 / PostgreSQL 19 job and runs the full matrix without a strict percentage gate.
- Before applying a skill in `.agents/skills/`, read it and confirm that its procedure fits this repository and task. Do not assume examples or paths from another project apply here.

## Git workflow

- Run every `gh` command only from this repository's root. Before each use, confirm that `pwd` matches `git rev-parse --show-toplevel`; do not run `gh` from another checkout or directory.
- Stage, commit, and push only when explicitly requested. Treat each as a separate operation; authorization for one does not authorize the others.
- Stage only files covered by the request and leave unrelated work untouched.
