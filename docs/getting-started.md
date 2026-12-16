# Getting Started and Local Development

Install the locked dependencies:

```sh
npm ci
```

This also configures Husky Git hooks through the package `prepare` script.
Before each commit, Husky checks that any staged change to `package.json` is
accompanied by a staged change to `package-lock.json`. The check compares
staged changes only; unstaged lockfile edits do not satisfy it. It checks that
both files changed, not whether their contents are consistent.

Husky also runs Oxlint and ESLint on `src/` and the TypeScript project check.
A failure in any check blocks the commit. You can run them manually:

```sh
npm run lint
npm run lint:eslint
npm exec -- tsc -b
```

ESLint uses a basic recommended configuration with React Hooks rules and a
Babel TypeScript parser. The TypeScript project check covers types, undefined
names, and unused locals and parameters. To also build the application:

```sh
npm run build
```

Start the local development server:

```sh
npm run dev
```

On the vehicle catalog, use the make, model, and year filters in the sidebar to
narrow the inventory. On smaller screens the filters appear above the search.
Each filter's options reflect the other selected filters;
choose "All" to clear a filter, or "Clear filters" to reset all three without
clearing the search text. Search applies alongside the selected filters.

Vehicle cards display auction start times as written in the synthetic dataset.
Those timestamps do not specify a timezone and are not converted to the
viewer's timezone.
