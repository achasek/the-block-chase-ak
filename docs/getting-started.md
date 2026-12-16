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

On the vehicle catalog, use the make, model, year, and starting-bid range
filters in the sidebar to narrow the inventory. On smaller screens the filters
appear above the search. The price range includes both selected endpoints and
uses fixed bounds from the full catalog. Dropdown options reflect the other
filters and the price range; an already selected option remains available even
when no vehicles match it. Choose "All" to clear a dropdown, or "Clear filters"
to reset all filters without clearing the search text. Search applies only to
vehicles matching the selected filters.

Vehicle cards display auction start times as written in the synthetic dataset.
Those timestamps do not specify a timezone and are not converted to the
viewer's timezone.
For future auctions, cards also show a countdown using the listed date and time
as the viewer's local time; the dataset does not identify an auction timezone.
Past start times do not show a countdown or imply an auction is live.

Select a vehicle card to view its photos, specifications, condition, seller,
and synthetic auction information. Use the photo controls to browse images.
The Place Bid flow is a mock: confirmation appears on the page, but no bid,
maximum bid, or notes are sent or saved, and auction data does not change.
