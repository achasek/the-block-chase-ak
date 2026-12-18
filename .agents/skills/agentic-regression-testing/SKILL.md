---
name: agentic-regression-testing
description: "Use when implementing, modifying, or proposing code changes, or when asked to run regression tests or verify an agent's work before finalizing. Select and run relevant tests, check pre-commit requirements, investigate regressions, and report exact results and limitations."
---

# Agentic Regression Testing

Validate behavior affected by an agent's changes before finalizing. Prefer
existing project tools and tests; do not claim that suggested code was tested
unless it was actually applied in an authorized workspace and verified.
These instructions guide the agent; they do not enforce a commit gate.

## 1. Establish scope and risks

1. Inspect the request, relevant implementation and tests, project guidance,
   `package.json`, and `.husky/pre-commit`. Check the working tree and staged
   changes without modifying them. Preserve unrelated work and data.
2. Identify changed behaviors, callers, boundaries, and regressions that
   matter: normal and invalid inputs, edge cases, errors, state transitions,
   and existing behavior. For UI changes consider accessibility, responsive
   behavior, and relevant user journeys. For persistence changes consider
   invalid input, failures, and concurrent updates.
3. Use or add focused automated tests for the requested behavior and meaningful
   edge cases. If coverage is missing and adding a test is in scope, add one
   following existing patterns. Avoid tests that only mirror implementation.
4. For advice or code suggestions without authorized edits, do not modify the
   repository merely to run tests. Explain what is unverified and provide
   relevant commands; run existing read-only checks when appropriate.

## 2. Run regression checks

Run the smallest focused tests first, then the broader checks below for code
changes. Group related test selections when practical. Inspect the current
scripts and hook first, since commands and their effects may change.

| Check                      | Command                                                                               | Purpose                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Focused Jest suites        | `npm test -- --runInBand tests/<suite>.test.tsx`                                      | Exercise affected UI behavior; select the relevant existing suites.                                                          |
| Component regression suite | `npm test -- --runInBand`                                                             | Run all Jest suites, including related behavior.                                                                             |
| Test type check            | `npm run test:types`                                                                  | Type-check tests and application code; Jest transpilation alone does not.                                                    |
| Local API and persistence  | `node --test scripts/bid-persistence.test.js`                                         | Run separately from Jest, especially for bid, API, data, and server changes.                                                 |
| End-to-end flows           | `npm run test:e2e` (`E2E_BROWSER_CHANNEL=chrome` if Chromium is unsupported)          | Browser checks of catalog, details, and bid flows; uses a temporary dataset copy, so `data/vehicles.json` is not modified.   |
| Staged formatting          | `npm run format:staged`                                                               | Check staged supported files without modifying the index or working tree.                                                    |
| Formatting checker tests   | `node --test scripts/check-staged-format.test.js`                                     | Run for changes to formatting, the hook, or related configuration.                                                           |
| Hook lint and type checks  | `npm run lint`, `npm run lint:eslint`, `npm exec -- tsc --noEmit --incremental false` | Run the hook's lint checks and a non-incremental, no-emit application type check without updating TypeScript build metadata. |
| Staged lockfile guard      | `sh scripts/lock_file_mismatch_guard.sh`                                              | When staged changes or commit readiness matter, check the actual index; it checks staged presence, not lockfile consistency. |

Run the local API and persistence suite for changes affecting that flow,
shared infrastructure, dependencies, or configuration; include it in a full
repository regression run. Run a production build when the change affects
bundling, dependencies, configuration, or application behavior where a build
is warranted. Check for tracked or user-owned build outputs first: the standard
`npm run build` can update build metadata and `dist/`. If preserving them is
necessary, use the no-emit type check above and run Vite with an isolated,
explicit output directory, reporting the commands actually used.

For visual or interactive changes, use an available browser to verify the
affected user journey and relevant viewport sizes when feasible. Use temporary
fixtures or an isolated copy for write-path tests; never submit a test bid
against the user's real working dataset without permission. Stop only
processes started for the task and clean up only task-owned temporary files.

### Pre-commit specifics

The current `.husky/pre-commit` runs the staged lockfile guard, staged Prettier
check, Oxlint, ESLint, and `npm exec -- tsc -b`; it does **not** run Jest or the
persistence tests.
Running `sh .husky/pre-commit` runs those commands against the current
environment: the guard and formatting check observe the actual staged index,
while lint, TypeScript, and Prettier configuration use working-tree files.
`tsc -b` can write build metadata.
Inspect the hook and potential output changes before invoking it. If running
the hook would overwrite user-owned artifacts, run its safe equivalent checks
individually and clearly report that the exact hook was not run.

Never stage, unstage, commit, reset, or alter the user's index just to make a
hook pass. A passing guard with no staged manifest change is not evidence that
the manifest and lockfile agree. If the hook fails, identify which check failed;
run independent remaining checks when safe, without masking the failure.

## 3. Investigate and report

- Fix regressions introduced by the task, rerun affected checks, and broaden
  coverage if failures reveal related risk. Do not silently fix unrelated
  pre-existing issues; distinguish them with evidence when possible.
- Do not install dependencies unless the manifest changed or validation
  exposes a missing dependency. Do not run destructive, external, or
  data-modifying checks without appropriate authorization.
- For documentation-only changes, run applicable documentation checks if
  available; do not imply code regression checks were run if they were not.
- Report the exact commands and pass/fail results, relevant manual checks,
  checks not run and why, and any remaining failures or uncertainty. If a
  required check is blocked, state the blocker and avoid claiming completion
  or a clean regression result.
