# End-to-End Tests (Playwright)

The [`e2e/`](../e2e) suites drive the real application in a browser and cover
the basic user flows. They complement, and do not replace, the Jest component
tests in [`tests/`](../tests) and the Node API tests in
[`scripts/`](../scripts).

| Spec                                                        | Flows covered                                                                                                                           |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [`navigation.spec.ts`](../e2e/navigation.spec.ts)           | Landing page to catalog, header logo (absent on home), opening a vehicle, back to catalog, unknown vehicle.                             |
| [`catalog.spec.ts`](../e2e/catalog.spec.ts)                 | Pagination, search and empty state, fuel type filter, filter plus search, keyboard use of the price slider, clearing filters.           |
| [`vehicle-details.spec.ts`](../e2e/vehicle-details.spec.ts) | Detail sections, photo gallery, live countdown, bid validation, saving a bid through the Vite plugin, and a conflicting bid with retry. |

## Running the tests

Install dependencies from the repository root:

```sh
npm ci
```

`npm ci` is a "clean install" that installs the project's dependencies exactly
as recorded in `package-lock.json`.

Then choose a browser setup:

- **Current macOS, Linux, or Windows:** install Playwright's Chromium once.

  ```sh
  npx playwright install chromium
  ```

- **Older macOS (for example macOS 12):** Playwright's bundled Chromium is not
  supported and the command above fails with
  `Playwright does not support chromium on mac12-arm64`. Skip it and run the
  tests in an installed [Google Chrome](https://www.google.com/chrome/) by
  setting `E2E_BROWSER_CHANNEL=chrome` (see
  [Running on an older Mac](#running-on-an-older-mac)).

Then run the tests:

```sh
npm run test:e2e                          # run all specs headlessly
npm run test:e2e -- e2e/catalog.spec.ts   # run one spec
npm run test:e2e -- --headed              # watch the browser
npm run test:e2e -- --ui                  # Playwright UI mode
npm run test:e2e:types                    # type-check the e2e sources
```

Playwright starts and stops its own dev server on `127.0.0.1:4173` (set
`E2E_PORT` to change it); you do not need `npm run dev`. After a failure, open
the trace with `npx playwright show-trace <path>` from the printed
`test-results/` path, or the HTML report in `playwright-report/` in CI.

### Running on an older Mac

1. Install Google Chrome if it is not already in `/Applications`. Do not run
   `npx playwright install chromium`.
2. Set `E2E_BROWSER_CHANNEL=chrome` for the command. Every `test:e2e` option
   above works with it:

   ```sh
   E2E_BROWSER_CHANNEL=chrome npm run test:e2e
   E2E_BROWSER_CHANNEL=chrome npm run test:e2e -- --headed
   ```

3. To avoid typing it each time, add this line to your shell profile (for
   example `~/.zshrc`) and open a new terminal:

   ```sh
   export E2E_BROWSER_CHANNEL=chrome
   ```

The variable is read by [`playwright.config.ts`](../playwright.config.ts).
When it is unset, Playwright uses its bundled Chromium, which is what CI does,
so do not set it there. Other values such as `msedge` also work if that
browser is installed.

## How the suite protects your data

The mock backend rewrites `data/vehicles.json` when a bid is confirmed. The
e2e server is started by [`e2e/dev-server.mjs`](../e2e/dev-server.mjs), which
copies the dataset to a temporary directory and sets `BID_DATA_FILE`.
[`vite.config.js`](../vite.config.js) passes it to the `bidApi` plugin, so
bids are saved to the copy, which is deleted when the server stops. Your
working tree is not modified. When `BID_DATA_FILE` is not set, the plugin
behaves as before.

Specs read the repository's dataset (read-only) through
[`e2e/vehicles.ts`](../e2e/vehicles.ts) to compute expected values rather than
hard-coding them. Tests run serially against one server, so each bid test uses
its own vehicle. Time-dependent behavior uses Playwright's clock rather than
the real date.

## Writing new e2e tests

- Prefer user-facing locators (`getByRole`, `getByLabel`) over CSS selectors.
  MUI marks required fields, so a label may read "Bid amount \*"; match with
  a role and a regular expression.
- Rely on web-first assertions (`expect(locator)...`) instead of fixed waits.
- Do not depend on the current date; use `page.clock`.
- Do not mutate the same vehicle's bid in two tests unless the order and
  expected values are controlled.
- Cover flows, not component internals; edge cases belong in the Jest tests.
