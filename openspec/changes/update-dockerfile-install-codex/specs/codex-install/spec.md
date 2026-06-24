## ADDED Requirements

### Requirement: Codex CLI is available in the base image
The base image SHALL include the `@openai/codex` npm package installed globally, with the `codex` binary accessible at `/usr/local/bin/codex` for all container users.

#### Scenario: codex binary is on PATH
- **WHEN** a developer opens a terminal in the devcontainer
- **THEN** running `which codex` returns `/usr/local/bin/codex`

#### Scenario: codex executes without error
- **WHEN** a developer runs `codex --version` in the devcontainer
- **THEN** the command exits with code 0 and prints a version string

### Requirement: Codex version is pinned and Renovate-managed
The Dockerfile SHALL declare a `CODEX_VERSION` ARG with a pinned version value and a `# renovate: datasource=npm depName=@openai/codex` comment above it, consistent with all other pinned tool ARGs in the file.

#### Scenario: Renovate comment is present
- **WHEN** the Dockerfile is scanned by Renovate
- **THEN** Renovate detects the `@openai/codex` npm dependency and creates version-bump PRs automatically

#### Scenario: Version ARG controls installed version
- **WHEN** the image is built with `--build-arg CODEX_VERSION=x.y.z`
- **THEN** `@openai/codex@x.y.z` is installed and `codex --version` reflects that version

### Requirement: Codex install is validated at build time
The Dockerfile SHALL include a `RUN codex --version` layer immediately after installing `@openai/codex` to catch install failures at image build time rather than at container startup.

#### Scenario: Smoke test layer exits 0 on successful install
- **WHEN** the Docker image build reaches the `RUN codex --version` layer
- **THEN** the layer exits with code 0, confirming the binary is functional

#### Scenario: Build fails fast on broken install
- **WHEN** the `@openai/codex` install produces a broken or missing binary
- **THEN** the `RUN codex --version` layer exits non-zero and the image build fails

### Requirement: enpalspec and codex share a single USER root block
The Dockerfile SHALL install both `@enpal/enpalspec` and `@openai/codex` within a single `USER root` block to minimize `USER` directive switches and Docker layer boundaries.

#### Scenario: Single USER root block covers both installs
- **WHEN** the Dockerfile layers are inspected
- **THEN** both `npm install -g @enpal/enpalspec` and `npm install -g @openai/codex` appear in the same `USER root` section, with only one subsequent `USER vscode` switch

### Requirement: CLAUDE_CODE_VERSION is bumped to 2.1.187
The Dockerfile SHALL declare `CLAUDE_CODE_VERSION=2.1.187` (up from `2.1.74`).

#### Scenario: Updated version ARG in Dockerfile
- **WHEN** `base/Dockerfile` is read
- **THEN** `ARG CLAUDE_CODE_VERSION=2.1.187` is present
