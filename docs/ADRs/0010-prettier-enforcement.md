# 0010 Prettier Formatting

## Status

Accepted

## Context

The project needs consistent formatting for code and other supported files so
contributors and agents can focus reviews on substantive changes rather than
formatting differences.

## Decision

Use [Prettier](https://prettier.io/) with the repository's
[configuration](../../.prettierrc.json): single quotes, no semicolons, and
trailing commas where supported. The Husky pre-commit hook checks the staged
contents of supported, non-ignored files without modifying them. Contributors
can also run the `format`, `format:check`, and `format:staged` npm scripts.

## Consequences

Formatting is checked locally before commits without overwriting unstaged
changes. The staged check uses the current working-tree configuration and
ignore rules. The [ignore file](../../.prettierignore) excludes generated
output, the lockfile, and the vehicle dataset. Existing files were not
reformatted when Prettier was introduced, so staging an existing file can
require formatting the whole file. Local hooks can be bypassed; the current
pull request workflow does not enforce formatting. See
[Getting Started](../getting-started.md) for commands and usage.
