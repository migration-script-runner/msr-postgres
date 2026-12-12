## Summary

Describe the change and the PostgreSQL behavior it affects.

## Related issue

Link the issue through the pull request's **Development** field. Omit issue-closing keywords from the description.

## Type of change

- [ ] Bug fix
- [ ] Feature
- [ ] Documentation
- [ ] Refactoring or maintenance
- [ ] Breaking change (include upgrade guidance)

## PostgreSQL and Node.js validation

List the PostgreSQL server major and Node.js versions exercised locally. GitHub Actions covers PostgreSQL 15–19 on Node.js 22, 24, and 26; only claim combinations that actually passed.

## Checks

- [ ] `npm test` (lint, build, typecheck, repository-script, unit, and isolated PostgreSQL integration tests)
- [ ] `npm run test:coverage:strict` (local 100% coverage gate; requires Docker)
- [ ] Relevant GitHub Actions checks passed
- [ ] User-facing documentation updated where needed
- [ ] Logs and examples contain no credentials, connection strings, or tokens
