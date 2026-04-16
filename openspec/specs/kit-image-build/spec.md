## ADDED Requirements

### Requirement: Base Dockerfile builds from MCR ubuntu with full tool stack
The repository SHALL contain a base Dockerfile at `base/Dockerfile` that starts from `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` and installs: Node.js LTS, Claude Code CLI (`npm install -g @anthropic-ai/claude-code`), `@enpal/enpalspec` (public npm), `gh` CLI, `git-delta`, `fzf`, `jq`, zsh, and the network firewall script matching the existing enpaldev Dockerfile stack. The `vscode` user created by the MCR base is kept as the non-root user throughout.

#### Scenario: Base Dockerfile FROM line
- **WHEN** `base/Dockerfile` is read
- **THEN** the `FROM` line is `FROM mcr.microsoft.com/devcontainers/base:ubuntu-24.04`

#### Scenario: Claude Code CLI installed
- **WHEN** the base image is built
- **THEN** `claude --version` exits successfully inside the container

#### Scenario: enpalspec installed
- **WHEN** the base image is built
- **THEN** `enpalspec --version` exits successfully inside the container

---

### Requirement: Image-build pipeline publishes to GHCR
The repository SHALL contain a GitHub Actions workflow at `.github/workflows/image-build.yml` that builds `base/Dockerfile` and pushes the resulting image to `ghcr.io/enpal/enpal-ai-kit:latest` as a public package.

#### Scenario: Image published to correct GHCR path
- **WHEN** the image-build workflow runs successfully
- **THEN** `ghcr.io/enpal/enpal-ai-kit:latest` is updated and pullable without authentication

#### Scenario: Push uses GITHUB_TOKEN
- **WHEN** the image-build workflow logs in to GHCR
- **THEN** it uses `secrets.GITHUB_TOKEN` with `packages: write` permission — no additional secrets required

---

### Requirement: Image-build triggers on push to main and weekly schedule
The image-build workflow SHALL trigger automatically on every push to `main` that changes files under `base/` and on a weekly cron schedule.

#### Scenario: Push to main with base Dockerfile change
- **WHEN** a commit touching `base/**` is pushed to `main`
- **THEN** the image-build workflow runs and publishes an updated image

#### Scenario: Weekly scheduled rebuild
- **WHEN** the weekly cron fires (regardless of code changes)
- **THEN** the image-build workflow runs, pulling in the latest OS and npm security patches

#### Scenario: Push to main without base Dockerfile change
- **WHEN** a commit that does not touch `base/**` is pushed to `main`
- **THEN** the image-build workflow does NOT run (path filter excludes it)

---

### Requirement: Image-build workflow supports manual dispatch
The image-build workflow SHALL include a `workflow_dispatch` trigger to allow on-demand rebuilds (e.g., after an enpalspec npm publish).

#### Scenario: Manual trigger
- **WHEN** a maintainer triggers the workflow manually from the GitHub Actions UI
- **THEN** the image is built and pushed to `ghcr.io/enpal/enpal-ai-kit:latest`
