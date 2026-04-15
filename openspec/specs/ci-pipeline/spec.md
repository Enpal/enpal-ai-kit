## ADDED Requirements

### Requirement: Pipeline triggers on PRs and pushes to main
The CI pipeline SHALL run automatically on every pull request targeting `main` and on every direct push to `main`.

#### Scenario: PR opened against main
- **WHEN** a pull request is opened or updated targeting the `main` branch
- **THEN** the pipeline runs build and test steps and reports pass/fail status on the PR

#### Scenario: Push to main
- **WHEN** a commit is pushed directly to `main`
- **THEN** the pipeline runs build and test steps

### Requirement: Pipeline installs dependencies with locked versions
The CI pipeline SHALL install dependencies using `pnpm install --frozen-lockfile` to ensure reproducible installs.

#### Scenario: Frozen lockfile install
- **WHEN** the install step runs
- **THEN** pnpm installs exactly the versions in `pnpm-lock.yaml` without modifying it

### Requirement: Pipeline builds the CLI
The CI pipeline SHALL compile the TypeScript source by running the `build` script in `packages/cli`.

#### Scenario: Successful build
- **WHEN** the build step runs after a successful install
- **THEN** `tsup` compiles `packages/cli/src/` to `packages/cli/dist/` with no errors

#### Scenario: Build failure fails the pipeline
- **WHEN** the build step exits with a non-zero code
- **THEN** the pipeline is marked as failed and subsequent steps do not run

### Requirement: Pipeline runs tests and publishes results
The CI pipeline SHALL run vitest with a JUnit reporter and publish the results to the Azure Pipelines test results UI.

#### Scenario: Tests pass
- **WHEN** all vitest tests pass
- **THEN** the pipeline publishes a JUnit XML report and the pipeline is marked as passed

#### Scenario: Tests fail
- **WHEN** one or more vitest tests fail
- **THEN** the pipeline publishes the JUnit XML report (with failure details) and the pipeline is marked as failed

#### Scenario: Test results always published
- **WHEN** the test step exits (whether passing or failing)
- **THEN** the `PublishTestResults` task runs unconditionally and makes individual test outcomes visible in the Azure UI

### Requirement: Pipeline uses Node 20 LTS
The CI pipeline SHALL run on Node 20 LTS using the `NodeTool@0` task with `versionSpec: 20.x`.

#### Scenario: Node version set
- **WHEN** the pipeline starts on the hosted agent
- **THEN** Node 20.x is active for all subsequent steps

### Requirement: pnpm is activated via corepack
The CI pipeline SHALL activate pnpm using `corepack enable`, which reads the pinned version from `packageManager` in `package.json`.

#### Scenario: Correct pnpm version used
- **WHEN** corepack is enabled on the agent
- **THEN** the pnpm version matches `pnpm@10.33.0` as declared in `package.json`
