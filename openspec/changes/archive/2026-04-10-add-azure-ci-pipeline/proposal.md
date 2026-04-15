## Why

enpaldev has no CI pipeline. Every build, test run, and correctness check is manual — there's no automated gate on PRs or merges to `main`. An Azure Pipelines configuration closes this gap and makes the project safe to collaborate on.

## What Changes

- Add `azure-pipelines.yml` at the repo root defining a CI pipeline
- Add `test-results/` to `.gitignore` (JUnit output directory)
- No changes to source code, package scripts, or existing tooling

## Capabilities

### New Capabilities

- `ci-pipeline`: An Azure Pipelines YAML that installs dependencies, builds the CLI, runs tests with JUnit output, and publishes test results — triggered on PRs and pushes to `main`

### Modified Capabilities

<!-- none -->

## Impact

- **New file**: `azure-pipelines.yml` at repo root
- **New file**: entry in `.gitignore` for `test-results/`
- **No production code changes**: pipeline is entirely additive
- **Dependencies**: no new runtime or devDependencies — vitest's `--reporter=junit` is built-in; corepack is built into Node 20
