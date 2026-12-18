# Getting Started and Local Development

## Contributor documentation

Start with the [contribution guidelines](contribution.md) for the development,
validation, and pull request workflow. If you use an AI agent, see
[Working With Agents in This Repository](leveraging-agentic-workflow.md) for
project-specific guidance and skill examples. For specific changes, consult
the [filter guide](extending-custom-filter.md), the
[vehicle details guide](extending-vehicle-details.md), the
[end-to-end testing guide](e2e-testing.md), the
[mock backend guide](mock-backend-setup.md), and the
[architecture decision records](ADRs/).

## Installation

Install the locked dependencies:

```sh
npm ci
```

Use a supported Node.js version; Node.js 24 is recommended for the application
and Jest.

This also configures Husky Git hooks through the package `prepare` script.
Before each commit, Husky checks that any staged change to `package.json` is
accompanied by a staged change to `package-lock.json`. The check compares
staged changes only; unstaged lockfile edits do not satisfy it. It checks that
both files changed, not whether their contents are consistent.

Husky also checks staged files with Prettier, runs Oxlint and ESLint on `src/`,
and runs the TypeScript project check.
A failure in any check blocks the commit. You can run them manually:

```sh
npm run lint
npm run lint:eslint
npm exec -- tsc -b
```

Prettier follows the configuration in `.prettierrc.json`. The hook checks the
contents staged in Git, including partially staged files, using the current
working-tree Prettier configuration and ignore rules; it does not rewrite files.
If it fails, format and review the affected files and update the staged changes
carefully. Existing files have not been reformatted as part of setup, so a
whole-file check can flag pre-existing formatting in a staged file.

```sh
npm run format:staged  # Check staged supported files without changing them
npm run format:check   # Check all non-ignored supported files
npm run format         # Rewrite all non-ignored supported files
```

Check or format an individual file with `npm exec -- prettier --check path/to/file`
or `npm exec -- prettier --write path/to/file`. The repository-wide check may
report existing formatting differences. Prettier ignores generated `dist/`,
coverage, the lockfile, and the vehicle dataset; see `.prettierignore` for the
full list. Review the working tree before running a write command.

ESLint uses a basic recommended configuration with React Hooks rules and a
Babel TypeScript parser. The TypeScript project check covers types, undefined
names, and unused locals and parameters. To build the application:

```sh
npm run build
```

## Testing

After installing dependencies, run the Jest component suites from the
repository root:

```sh
npm test
```

To run one component suite or keep Jest running as files change:

```sh
npm test -- tests/BidModal.test.tsx
npm test -- --watch
```

Jest uses jsdom and React Testing Library. Its test-only Babel transform
approximates Vite environment variables with `NODE_ENV=test`, so the component
tests exercise the development bid flow; production builds still use Vite.
Jest transpiles TypeScript but does not type-check it. Run the test type check
separately:

```sh
npm run test:types
```

The test directory has its own `tsconfig.json` so editors can discover the
same Jest and testing-library types used by the test type check. If diagnostics
remain after installing dependencies, restart the editor's TypeScript server.

The local bid persistence and API tests use Node's test runner and are not
included in `npm test`. The staged formatting checker also has a separate Node
test suite. Run them with:

```sh
node --test scripts/bid-persistence.test.js scripts/check-staged-format.test.js
```

Browser-based end-to-end tests use Playwright and are also separate from
`npm test`. They save bids to a temporary dataset copy, not
`data/vehicles.json`. See the [end-to-end testing guide](e2e-testing.md).

Pull requests targeting `main` run these test suites, the test type check,
both linters, and the production build in GitHub Actions using Node.js 24.
The workflow does not run the staged-file hook checks, which depend on a
developer's local Git index.

## Running locally

Start the local development server:

```sh
npm run dev
```

On the vehicle catalog, use the make, model, year, fuel type, and starting-bid range
filters in the sidebar to narrow the inventory. On smaller screens the filters
appear above the search. The price range includes both selected endpoints and
uses fixed bounds from the full catalog. Dropdown options reflect the other
filters and the price range; an already selected option remains available even
when no vehicles match it. Choose "All" to clear a dropdown, or "Clear filters"
to reset all filters without clearing the search text. Search applies only to
vehicles matching the selected filters.
Results are displayed 12 at a time; use the page controls below the grid to
move between pages. Changing the search or filters returns to the first page.
Pagination limits rendered cards, but the full dataset is still loaded and
filtered in the browser.

Vehicle cards display auction start times as written in the synthetic dataset.
Those timestamps do not specify a timezone and are not converted to the
viewer's timezone.
For future auctions, cards also show a countdown using the listed date and time
as the viewer's local time; the dataset does not identify an auction timezone.
Past start times do not show a countdown or imply an auction is live.

Select a vehicle card to view its photos, specifications, condition, seller,
and synthetic auction information. A banner over the main photo counts down
to a future auction start using the viewer's local time, like the catalog
cards, but also displays seconds. It disappears at the start and does not
indicate that bidding is live.
Use the photo controls to browse images.
The Place Bid flow is a mock available on the local development server. A
confirmed bid updates that vehicle's `current_bid` in `data/vehicles.json` and
the displayed current bid; this modifies the working tree and persists across
restarts. A bid must exceed the current bid by at least one dollar, or meet
the starting bid if no current bid exists. The server checks the latest saved
bid again when submitting. Bid count is not changed, and optional maximum bids and notes are not
saved. No real auction bid is submitted. The local write endpoint is not
available in production builds or Vite preview, where Place Bid is disabled.
Run the development server only on a trusted local machine.
For backend setup, endpoint behavior, and limitations, see the
[mock backend guide](mock-backend-setup.md).
