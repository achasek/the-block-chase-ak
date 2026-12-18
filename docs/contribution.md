# Contributing

Thank you for helping improve The Block. These guidelines apply whether you
work independently or with an agent. The project is a buyer-side vehicle
auction prototype; review the [README](../README.md) for its scope,
architecture, and limitations before proposing changes.

## Get started

1. Follow [Getting Started](getting-started.md) to install dependencies,
   configure local hooks, run the app, and find the test commands.
2. Inspect the relevant implementation, tests, and documentation. Consult the
   [architecture decision records](ADRs/) for decisions related to your work,
   and verify older descriptions against the current code.
3. Define the problem and expected behavior before making a focused change.
   For substantial changes, discuss the approach and tradeoffs with the
   project maintainers before investing in a larger implementation.

If you use an AI agent, see
[Working With Agents in This Repository](leveraging-agentic-workflow.md) for
prompt examples, repository guidance, available skills, and regression testing.
You remain responsible for reviewing and validating the resulting work.

## Make a change

- Keep changes scoped to the intended outcome and follow existing React,
  TypeScript, Material UI, and project conventions. Reuse existing helpers and
  dependencies where practical.
- Preserve existing behavior unless a change is intentional. Handle invalid
  input and error states clearly, and update relevant types and consumers
  together.
- For UI changes, consider keyboard access, accessible labels, responsive
  layouts, and loading, empty, and error states.
- Add or update tests for changed behavior and meaningful edge cases. Update
  the README, guides, or comments when behavior, setup, or decisions change.
  The [filter guide](extending-custom-filter.md) is a starting point for
  catalog filter changes, and the
  [vehicle details guide](extending-vehicle-details.md) for the details card.
- Protect secrets and private information. Avoid including credentials or
  sensitive data in code, commits, logs, screenshots, or pull requests.

The inventory is synthetic, and bids are simulated. Confirming a mock bid on
the development server modifies [`data/vehicles.json`](../data/vehicles.json).
Use temporary fixtures or an isolated copy for write-path testing, and review
any intended dataset changes. See the [mock backend guide](mock-backend-setup.md)
for setup, persistence behavior, and limitations.

## Validate and review

Run the relevant focused tests first, then the broader checks appropriate to
your change. The [testing section](getting-started.md#testing) documents the
Jest suites, separate Node tests, and test type check; the same guide covers
linting, formatting, and the build. For UI changes, also exercise the affected
flow in a browser when practical.

The local Husky pre-commit hook checks staged formatting and dependency-file
presence, runs both linters, and checks TypeScript. It does **not** run the
Jest or Node regression suites. The dependency-file guard checks staged
presence, not whether the lockfile is consistent. The
[pull request workflow](../.github/workflows/regression.yml) runs tests,
linters, type checking, and a build for pull requests targeting `main`; it does
not run the staged-file hook checks. Neither replaces human review.

Before submitting, inspect your diff and avoid including unrelated changes,
generated output, secrets, or accidental modifications to the vehicle data.
Record exact checks and results, including any failures or checks not run.
Investigate regressions caused by your change and be explicit about known
limitations or pre-existing failures.

## Open a pull request

Use the repository's [pull request template](../.github/pull_request_template.md)
to explain the motivation and changes, link relevant context, and report
validation and outcomes. Describe user-facing changes and include screenshots
or recordings when useful. Call out data, security, compatibility, and
documentation impacts, along with assumptions or follow-up work. Respond to
review feedback and update your validation results when changes warrant it.
