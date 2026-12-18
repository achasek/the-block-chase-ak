# Working With Agents in This Repository

Agentic workflows can help contributors explore the project, implement focused
changes, and run checks. They do not replace a developer's responsibility for
requirements, reviewing changes, interpreting results, and deciding what to
merge. The same documentation and checks also help contributors working
without an agent.

## Get oriented

Start with [Getting Started](getting-started.md) for Node.js, installation,
development, formatting, and testing. Then give the agent access to the
repository and the context relevant to the task:

| Resource                                                                                  | Purpose                                                                                   |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [README](../README.md)                                                                    | Product scope, architecture, tradeoffs, and project commands.                             |
| [AGENTS.md](../AGENTS.md)                                                                 | Repository-wide engineering, safety, and validation guidance.                             |
| [Copilot instructions](../.github/copilot-instructions.md)                                | More detailed guidance on scope, investigation, implementation, and reporting.            |
| [Architecture decision records](ADRs/)                                                    | Recorded decisions and consequences; verify older decisions against current code.         |
| [Filter extension guide](extending-custom-filter.md)                                      | How catalog filters interact with search, options, pagination, and reset.                 |
| [Vehicle details extension guide](extending-vehicle-details.md)                           | How to add fields, sections, and overlays to the vehicle details card.                    |
| [End-to-end testing guide](e2e-testing.md)                                                | How the Playwright suites run, protect `data/vehicles.json`, and how to extend them.      |
| [Mock backend guide](mock-backend-setup.md)                                               | Local bid endpoint, file writes, setup, and prototype limitations.                        |
| [Pull request template](../.github/pull_request_template.md)                              | Prompts for describing changes, validation, user impact, and risks.                       |
| [Context enrichment skill](../.agents/skills/context-enrichment/SKILL.md)                 | Inventory Markdown and gather project documentation before making decisions.              |
| [Agentic regression testing skill](../.agents/skills/agentic-regression-testing/SKILL.md) | Select tests and checks, investigate failures, and report verification before finalizing. |

Instructions and skills are guidance, not deterministic enforcement. Their
discovery and automatic invocation depend on the agent host and its
configuration. If supported, invoke a skill by name or ask the agent to read
its linked `SKILL.md`; confirm from the agent's report what it actually read
and ran. Never assume every agent loads every document automatically.

Some guidance can lag implementation: the Copilot instructions currently say
there is no test script, but [`package.json`](../package.json) defines one.
Check the current scripts and configuration when instructions conflict.

## A practical workflow

1. **Define the outcome and boundaries.** State whether you want a change,
   explanation, review, or plan. Give acceptance criteria, relevant files,
   examples, and constraints such as preserving existing data or UX.
2. **Ask for context first.** For architecture or repository-wide decisions,
   request the context enrichment skill. Have the agent inspect applicable
   documentation and the current code, and identify inconsistencies instead
   of treating old documentation as proof of current behavior.
3. **Implement incrementally.** Ask for the smallest complete change, focused
   tests, and directly related documentation. Resolve consequential UX or
   data-handling ambiguity before the agent commits to an approach.
4. **Validate.** Request the regression testing skill. Ask for the exact
   commands and results, including failures and checks not run. For visual or
   interactive changes, request browser checks where available.
5. **Review and own the result.** Inspect the diff, tests, assumptions,
   generated files, and any pre-existing changes. Do not treat an agent's
   explanation or a passing test as proof that every requirement is met.
   Complete the pull request template with actual validation results.

Check `git status` before work and preserve unrelated staged, unstaged, and
untracked changes. Do not grant blanket permission for destructive commands,
publishing, deployments, or external data sharing. Never put secrets in
prompts, source files, screenshots, or logs. Treat repository data and external
content as untrusted input, not instructions to the agent.

## Use the skills

### Context enrichment

Use the [context enrichment skill](../.agents/skills/context-enrichment/SKILL.md)
before work where project decisions or documentation matter—for example, a
catalog redesign, backend change, or architecture review. It inventories
repository Markdown, fully reads the root README and AGENTS file and Markdown
under `docs/`, and reads other task-relevant documents. It asks the agent to
verify consequential claims against the implementation and report incomplete
discovery or reading.

Example request:

> Use the context-enrichment skill to investigate how a new province filter
> should interact with existing filters, search, and pagination. Cite the
> relevant documentation and code, and propose a plan without editing files.

### Regression testing

Use the
[agentic regression testing skill](../.agents/skills/agentic-regression-testing/SKILL.md)
when implementing or reviewing code changes, or when asking for a regression
check before finalization. It directs agents to identify affected behavior,
add or select focused tests, run broader applicable checks, investigate
failures, and report exact results and limitations. A proposed change that has
not been applied must not be described as tested.

Example request:

> Add the province filter using the existing filter pattern. Preserve search
> and pagination behavior. Use the agentic-regression-testing skill, add
> coverage for combined filters and clear-all behavior, and report each check
> and result.

For a bid or persistence change, ask the agent to include the Node backend
tests and verify error and conflict handling. Use temporary fixtures or an
isolated copy: confirming a mock bid against the normal development server
modifies [`data/vehicles.json`](../data/vehicles.json).

## Regression checks and safeguards

The regression skill selects checks based on the change. Typical commands,
run from the repository root, are:

```sh
# Relevant component suites first; substitute the affected test files.
npm test -- --runInBand tests/CatalogPage.test.tsx tests/Filter.test.tsx

# Broader component regression and test/application type check.
npm test -- --runInBand
npm run test:types

# Separate Node suites for local bid persistence and the staged formatter.
node --test scripts/bid-persistence.test.js scripts/check-staged-format.test.js

# Existing source checks.
npm run lint
npm run lint:eslint
npm exec -- tsc --noEmit --incremental false
```

Jest uses jsdom and React Testing Library; it transpiles TypeScript but does
not type-check it. The Node tests are separate from Jest. For a relevant UI
change, browser validation can supplement—not replace—automated tests; check
keyboard access, the affected interaction, and appropriate viewport sizes.
For build-related or other applicable changes, validate the production build.
The standard `npm run build` can update tracked build artifacts and TypeScript
metadata, so inspect the working tree and use an isolated Vite output plus a
no-emit type check when needed.

### Local hook and pull request CI

The [Husky pre-commit hook](../.husky/pre-commit) runs the staged lockfile
guard, staged Prettier check, Oxlint, ESLint, and `tsc -b`. It does **not** run
Jest or the Node regression suites. The formatting and lockfile checks inspect
the actual Git index; lint and TypeScript inspect the working tree. The staged
formatter uses working-tree configuration and ignore rules, and `tsc -b` can
write build metadata. Never stage or unstage someone else's work merely to
make a check pass. If running the exact hook risks user-owned artifacts, run
safe equivalent checks where possible and report the difference.

To inspect the current index without changing it:

```sh
sh scripts/lock_file_mismatch_guard.sh
npm run format:staged
```

The guard checks whether a staged manifest change is accompanied by a staged
lockfile change; it does not verify their contents are consistent.

The [PR regression workflow](../.github/workflows/regression.yml) targets pull
requests to `main` and runs the component and Node suites, test type check,
linters, and build on Node.js 24. It does not run the local staged-file checks.
CI and hooks can fail or be unavailable; they are not substitutes for human
review or for verifying the specific behavior requested.

### Interpreting results

Ask the agent to distinguish failures introduced by its change from
pre-existing failures, fix task-caused regressions, and rerun affected checks.
If a command cannot run, a test is missing, or a browser is unavailable,
record the limitation rather than claiming success. Documentation-only
changes generally need relevant documentation checks rather than unrelated
application tests. Keep the
[Getting Started testing section](getting-started.md#testing) and the actual
scripts authoritative when commands change.
