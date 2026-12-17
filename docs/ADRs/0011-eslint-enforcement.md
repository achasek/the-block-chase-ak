# 0011 ESLint and Oxlint

## Status

Accepted

## Context

The project needs automated checks for common code defects and React-specific
patterns. Linting complements TypeScript's type checks, Prettier's formatting,
and behavior tests; it does not replace them.

## Decision

Use both [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) and
[ESLint](https://eslint.org/). Oxlint provides a fast general-purpose lint
pass over `src/`. ESLint provides a separately configured pass for TypeScript
and TSX files in `src/`, combining recommended JavaScript rules with the
React Hooks recommended rules. Running both retains the fast Oxlint pass while
also applying the project's explicitly configured React Hooks rules; some
diagnostics may overlap.

ESLint uses the Babel TypeScript parser. Its `no-undef` and `no-unused-vars`
rules are disabled in this configuration because TypeScript checks those
concerns without misinterpreting TypeScript and JSX references.

## Consequences

The [pre-commit hook](../../.husky/pre-commit) and
[pull request workflow](../../.github/workflows/regression.yml) run both
linters. Contributors can run them separately with `npm run lint` and
`npm run lint:eslint`. The two passes add execution time and may report
overlapping issues; their configurations and scope should be reviewed as the
project evolves. The current commands target `src/`, not all repository files.
See [Getting Started](../getting-started.md) for the other checks.
