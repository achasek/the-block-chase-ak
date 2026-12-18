# The Block

A buyer-side vehicle auction prototype built for the OPENLANE coding challenge.
Browse synthetic inventory, inspect a vehicle, and submit a **mock bid** that
updates the local dataset. No real auction transaction takes place.

## How to Run

1. Install Node.js 24 and npm. Node.js 24 is recommended for the application
   and its test tooling.
2. From the repository root, install the locked dependencies:

   ```sh
   npm ci
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Open the local URL printed by Vite. Choose **Explore inventory**, filter or
   search the catalog, and select a vehicle to see its details and place a
   mock bid.

**Local data is modified by bidding:** confirming a bid changes that vehicle's
`current_bid` in [`data/vehicles.json`](data/vehicles.json). The change
persists across restarts and appears in the Git working tree. Keep the
development server on a trusted local machine.

For additional setup, testing, and Git hook details, see
[Getting Started](docs/getting-started.md).

## Time Spent

An exact time total was not recorded. Development proceeded incrementally:
project setup and safeguards, catalog and filters, vehicle details, mock
bidding and local persistence, then automated tests. The scope was prioritized
around the buyer's browse-to-bid journey rather than a production marketplace. This project was completed within the recommended timeframe.

## Assumptions and Scope

- The included inventory is synthetic. Auction dates were moved to
  December 21–27, 2026 (might be updated depending on when this project is assesssed) for the prototype, retaining their original times of
  day; they are not normalized relative to the viewer's current date.
- Auction timestamps have no timezone. Displayed dates preserve the provided
  clock time; countdowns interpret that time in the viewer's local timezone.
  A countdown is shown only while the start time is in the future, without
  claiming the auction is live afterward.
- Bids are demonstrations, not financial commitments. The local server saves
  the submitted amount only; it does not increment the bid count or save notes
  or maximum bids. The optional maximum is validated but does not enable
  automatic bidding.
- Bidding requires the local Vite development server. Production builds and
  Vite preview do not include the write endpoint and disable the Place Bid
  button. There is no shared production auction service or database.
- Authentication, buyer accounts, checkout, payments, seller workflows, and
  dealer administration are out of scope. Market valuations and vehicle
  history are explicitly marked unavailable rather than presented as facts.

## Stack

- **Frontend:** React, TypeScript, Vite, Material UI, and React Router.
- **Backend:** A local-only Vite development-server middleware exposes
  `POST /api/bids`; Node.js file utilities validate and persist mock bids.
  This is not a standalone or production backend.
- **Database:** None. The client imports the supplied JSON inventory; local
  mock bids update that JSON file.
- **Quality and workflow:** Jest, jsdom, React Testing Library, Node's test
  runner, TypeScript, Oxlint, ESLint, npm, and Husky.

## What I Built

- A responsive catalog with make, model, year, and fuel type filters, an inclusive
  starting-bid range slider, keyword search, and a clear-filters action.
  Search applies to the already-filtered inventory; clearing filters preserves
  the search text. Dropdown options reflect the other filters and price range.
  Results are paginated 12 at a time; changing search or filters returns to the
  first page.
- Vehicle cards with imagery, engine, odometer, location, starting bid, auction
  start, and a future-only countdown. Long auction dates truncate, with the
  full date available on hover when the text overflows.
- A vehicle detail page with a photo gallery, specifications, condition,
  damage notes, seller, and auction information. Failed detail photos use an
  accessible local placeholder, and an unknown vehicle ID has a clear
  not-found state.
- A mock bid dialog with whole-dollar validation, optional maximum and notes,
  cancellation, saving/error states, and confirmation. A bid must exceed the
  current bid by at least $1, or meet the starting bid when no current bid
  exists. A successful save updates the visible current bid.

### Architecture

[`src/App.tsx`](src/App.tsx) defines the home, catalog, and
`/vehicles/:vehicleId` routes. Pages own navigation and catalog state;
reusable components in [`src/components/`](src/components/) render filters,
cards, the gallery, and the bid dialog. Shared vehicle types and formatting,
search, countdown, and bid-request helpers live in
[`src/types.ts`](src/types.ts) and [`src/utils.ts`](src/utils.ts).
The catalog and vehicle detail routes share a decorative wave background via
[`WaveLayout`](src/components/WaveLayout/WaveLayout.tsx).

The catalog filters imported inventory in memory, applies tokenized,
case-insensitive search afterward, and renders only the current page. This
client-side pagination does not reduce inventory download or filtering costs.
The detail page looks up the selected
vehicle by ID. On confirmation, the client posts the vehicle ID and amount to
the local middleware in [`scripts/bid-api.js`](scripts/bid-api.js).
[`scripts/bid-persistence.js`](scripts/bid-persistence.js) reads the latest
file, validates the minimum again, serializes writes within that server
instance, and replaces the file through a temporary file. A stale bid receives
a conflict response and the UI presents the updated minimum instead of
reporting success. See the [mock backend guide](docs/mock-backend-setup.md)
for setup, endpoint details, and limitations.

## Notable Decisions

- **Product and interaction:** Filters compose before search, range endpoints
  are inclusive, and clear filters leaves the search alone. Options respond to
  other filters, while a selected option remains available even when there are
  no matches. This makes narrowing results predictable without trapping a
  selection.
- **Pagination:** Results are divided into pages of 12 after filtering and
  search, so each page renders fewer cards and associated DOM elements while
  providing clear page navigation and a result count. Changing search or
  filters returns to page one, avoiding an out-of-range or confusing page.
  This improves rendering work for the prototype, but all inventory is still
  downloaded and filtered in the browser; it does not solve data-transfer or
  filtering scalability.
- **Craft and accessibility:** Material UI provides consistent controls and
  responsive layouts; labeled slider handles, semantic vehicle details,
  dialog controls, image alternatives, and explicit empty and error states
  support the core journey. The design was iterated against supplied reference
  screenshots.
- **Technology:** npm keeps dependency and script management straightforward;
  React and Vite provide a component-based client and fast local tooling;
  TypeScript adds development-time checks; Material UI speeds up styling; and
  React Router provides navigable pages. Public component and utility comments
  use JSDoc to help explain intent in the editor. The accepted
  [architecture decision records](docs/ADRs/) capture these choices, including
  the REST-oriented API direction. The implemented API is deliberately much
  narrower than a scalable auction backend.
- **Persistence tradeoff:** Writing the synthetic JSON demonstrates visible,
  restart-persistent state without introducing a database. The endpoint
  restricts requests to the local machine, checks inputs, and rechecks bids
  before saving. Its in-process write queue is not a distributed lock, and the
  file is not a substitute for transactional, multi-user persistence.

### Development workflow and collaboration

The workflow combined individual contribution and product decisions with
human oversight of an AI coding assistant. Work proceeded iteratively:
requirements and reference screenshots guided changes, implementation
choices and tradeoffs were discussed, and behavior was checked with automated
tests, development tools, and browser validation. Agent assistance supported
implementation, documentation, and validation; it did not replace human
direction or responsibility for the result.

The repository includes safeguards and shared context for both agent-assisted
and individual development:

- [`AGENTS.md`](AGENTS.md) provides general repository context and standards
  for compatible coding agents: scope, safety, implementation, accessibility,
  and validation. The [Copilot instructions](.github/copilot-instructions.md)
  supplement those standards with a concrete Copilot workflow for classifying
  requests, gathering context, preserving existing work, handling ambiguity,
  validating changes, and reporting results. Keeping both provides general
  guidance for tools that recognize `AGENTS.md` and additional workflow detail
  for Copilot experiences that support repository instructions. They overlap
  on important safeguards, so maintain both when project practices change.
  Whether either file is loaded depends on the tool and its configuration;
  neither is automated enforcement or a substitute for tests and human review.
- [Architecture decision records](docs/ADRs/) and the
  [getting-started guide](docs/getting-started.md) explain decisions, setup,
  assumptions, and limitations, helping contributors understand the project
  without relying solely on conversation history.
- The [pull request template](.github/pull_request_template.md) prompts authors
  to describe changes, validation, user experience, data and security
  implications, and documentation. This gives reviewers a consistent basis
  for discussion, whether changes were written directly or with an agent.
- Unit and persistence tests capture expected behavior and catch regressions.
  Husky checks staged files with Prettier, runs lint and TypeScript checks
  before commits, and checks that
  `package.json` and the lockfile are staged together when the manifest
  changes; that lockfile check does not verify semantic consistency. Tests
  are run separately and are not part of the pre-commit hook.

Together, these practices provide clear direction for agents and a shared,
reviewable workflow for other developers. Documentation and automation reduce
ambiguity, while review and judgment remain necessary for correctness and
appropriate scope.

### Related documentation

- [Getting Started and Local Development](docs/getting-started.md)
- [Working With Agents in This Repository](docs/leveraging-agentic-workflow.md)
- [ADR 0001: npm initialization](docs/ADRs/0001-npm-init.md)
- [ADR 0002: React frontend and Vite](docs/ADRs/0002-react-frontend.md)
- [ADR 0003: Material UI](docs/ADRs/0003-material-ui.md)
- [ADR 0004: TypeScript](docs/ADRs/0004-typescript.md)
- [ADR 0005: React Router](docs/ADRs/0005-react-router-dom.md)
- [ADR 0006: REST API direction](docs/ADRs/0006-rest-api.md)
- [ADR 0007: JSDoc](docs/ADRs/0007-jsdocs.md)

## Testing

From the repository root:

```sh
npm test                              # Jest component suites
npm run test:types                    # Type-check application and test sources
node --test scripts/bid-persistence.test.js  # Local persistence and API tests
npm run test:e2e                      # Playwright end-to-end tests (see docs/e2e-testing.md)
npm run lint                          # Oxlint
npm run lint:eslint                   # ESLint
npm exec -- tsc --noEmit --incremental false
npm run build                         # Type-check and production build
```

The component suites cover the bid dialog and its validation and error states,
filter controls, search, price slider, vehicle cards and countdowns, gallery,
and detail display. Persistence tests use temporary data to cover validation,
missing vehicles, conflicting bids, serialized writes, and local API behavior.
Jest uses jsdom and React Testing Library; it transpiles TypeScript, so its
type check is a separate command. Browser checks during development exercised
the bid flow, responsive layout, and persistence. See
[Getting Started](docs/getting-started.md#testing) for single-suite and watch
commands.

In addition to the unit tests included, the copilot agent comes equipped with Playwright via an embedded browser.

## What I'd Do With More Time

- Replace local JSON writes with a proper service and transactional database;
  implement authentication, authorization, audit history, and reliable
  concurrent bidding before treating bids as real.
- Define actual auction timezones and lifecycle rules, including open/closed
  bidding, bid increments, live updates, and bid-count behavior.
- Extend integration and end-to-end coverage across full catalog filtering,
  navigation, accessibility, responsive layouts, and multi-client conflicts;
  test the production-disabled bid flow separately.
- Move filtering, search, and pagination to a data service for larger
  inventories so the browser fetches only the requested results. Evaluate
  bundle splitting and image loading. Add genuine market/history integrations
  only when their data and provenance are available.
- Improve validation of input.
- Extend CI coverage to pushes to main and additional end-to-end checks.
- Add e2e tests with Playwright with robust examples, fixtures, and expanded example data.
- Docker image building and containerization.
- Reorganization of file structure and increased modularization for reusability.
- Increased utilization of Typescript. Given the time constraints, I only really was able to use Typescript in defining the envelope of the vehicle metadata. I would enrich this.
- I would filter vehicles by auction start-dates that have since passed.
