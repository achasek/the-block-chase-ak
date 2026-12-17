# 0009 Husky Pre-commit Checks

## Status

Accepted

## Context

Contributors need quick, consistent feedback on formatting, lint, types, and
dependency-file changes before creating a commit. These checks complement
regression tests and pull request CI; they do not replace review or testing.

## Decision

Use [Husky](https://typicode.github.io/husky/) to configure a Git pre-commit
hook. The npm `prepare` script sets up Husky during dependency installation.
The [hook](../../.husky/pre-commit) runs a staged lockfile guard, checks staged
supported files with Prettier, runs Oxlint and ESLint, and checks TypeScript
with `tsc -b`. A failing check blocks the commit.

## Consequences

Contributors receive feedback locally before committing, at the cost of
running checks on each commit. The lockfile guard checks that a staged
`package.json` change is accompanied by a staged `package-lock.json` change;
it does not verify their contents are consistent. Prettier checks staged file
contents without rewriting them, while lint and TypeScript check the working
tree. The hook does not run Jest or the Node regression tests. Local hooks can
be bypassed or unavailable, so they are not a substitute for CI. See
[Getting Started](../getting-started.md) for setup and test commands.
