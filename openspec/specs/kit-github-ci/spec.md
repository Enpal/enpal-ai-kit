## ADDED Requirements

### Requirement: CI pipeline uses GitHub Actions
The `enpal-ai-kit` repository SHALL use GitHub Actions (`.github/workflows/ci.yml`) as its CI system. No Azure Pipelines configuration SHALL be present.

#### Scenario: GitHub Actions workflow file exists
- **WHEN** the repository is inspected
- **THEN** `.github/workflows/ci.yml` exists and no `azure-pipelines.yml` file is present

---

### Requirement: Pipeline triggers on PRs and pushes to main
The CI workflow SHALL run automatically on every pull request targeting `main` and on every direct push to `main`.

#### Scenario: PR opened against main
- **WHEN** a pull request is opened or updated targeting `main`
- **THEN** the workflow runs and reports pass/fail status on the PR

#### Scenario: Push to main
- **WHEN** a commit is pushed directly to `main`
- **THEN** the workflow runs build and test steps

---

### Requirement: Pipeline uses Node 20 LTS
The CI workflow SHALL specify Node 20 LTS in its `actions/setup-node` step.

#### Scenario: Node version set to 20
- **WHEN** the workflow runs
- **THEN** Node 20.x is active for all subsequent steps

---

### Requirement: Pipeline activates pnpm via corepack
The CI workflow SHALL activate pnpm by running `corepack enable`, which reads the pinned version from `packageManager` in the root `package.json`.

#### Scenario: Correct pnpm version used
- **WHEN** corepack is enabled in the workflow
- **THEN** the pnpm version matches the value declared in `packageManager` in `package.json`

---

### Requirement: Pipeline installs dependencies with locked versions
The CI workflow SHALL install dependencies using `pnpm install --frozen-lockfile`.

#### Scenario: Frozen lockfile install
- **WHEN** the install step runs
- **THEN** pnpm installs exactly the versions in `pnpm-lock.yaml` without modifying it

---

### Requirement: Pipeline builds the CLI
The CI workflow SHALL compile the TypeScript source by running the build script.

#### Scenario: Successful build
- **WHEN** the build step runs after a successful install
- **THEN** `tsup` compiles `src/` to `dist/` with no errors

#### Scenario: Build failure fails the workflow
- **WHEN** the build step exits with a non-zero code
- **THEN** the workflow is marked as failed and subsequent steps do not run

---

### Requirement: Pipeline runs tests
The CI workflow SHALL run the vitest test suite and fail the workflow if any tests fail.

#### Scenario: Tests pass
- **WHEN** all vitest tests pass
- **THEN** the workflow step exits with code 0 and the workflow is marked as passed

#### Scenario: Tests fail
- **WHEN** one or more vitest tests fail
- **THEN** the workflow step exits with a non-zero code and the workflow is marked as failed
