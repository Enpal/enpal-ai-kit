## Why

`enpaldev` installs `@enpal/enpalspec` via a private GitHub package, blocking non-Enpal users (internal non-devs: PMs, analysts, data scientists) who lack GitHub token auth. An OSS sibling CLI using Anthropic's public Claude Code base image removes every private dependency, making a ready-made Claude Code devcontainer available to anyone with Docker Desktop and VS Code.

## What Changes

- New CLI package `enpal-ai-kit` (separate repo, independently versioned) — same core architecture (analyzers, patchers, commands) as `enpaldev`
- New GitHub Actions image-build pipeline: builds a base image from `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` with Node.js, Claude Code CLI (`@anthropic-ai/claude-code`), enpalspec, and supporting tools (gh, git-delta, fzf, jq, zsh, network firewall); publishes to `ghcr.io/enpal/enpal-ai-kit:latest`; triggers on push to `main` and weekly schedule
- Dockerfile template: single `FROM ghcr.io/enpal/enpal-ai-kit:latest` — no manual installs; enpalspec is baked into the base image
- `devcontainer.json` template: `remoteUser: "node"`, `~/.claude` mount, NET_ADMIN/NET_RAW caps, Claude Code extension
- Remove enpalspec "next steps" hint from `init` command outro (enpalspec is already in the container)
- Replace Azure Pipelines CI (`azure-pipelines.yml`) with GitHub Actions (CLI build/test workflow)
- Package name and bin: `enpal-ai-kit`

## Capabilities

### New Capabilities

- `kit-init`: The `init` command for `enpal-ai-kit` — stamps devcontainer files, runs stack analyzers (dotnet, compose) and patchers, omits enpalspec hint from outro
- `kit-templates`: Dockerfile (`FROM ghcr.io/enpal/enpal-ai-kit:latest`, no additional layers) and `devcontainer.json` (`node` user, `~/.claude` mount, NET_ADMIN/NET_RAW caps, Claude Code extension)
- `kit-github-ci`: GitHub Actions workflow for CLI build and test (replaces Azure Pipelines)
- `kit-image-build`: GitHub Actions workflow that builds the base devcontainer image and publishes it to `ghcr.io/enpal/enpal-ai-kit:latest`

### Modified Capabilities

(none — existing `enpaldev` specs are unchanged)

## Impact

- New standalone package in its own repo (`enpal-ai-kit`); no changes to existing `enpaldev` package
- Analyzers and patchers are copied (not shared via import) — no cross-package dependency
- `@enpal/enpalspec` baked into the GHCR base image; removed from the stamped Dockerfile template entirely
- New GHCR package `ghcr.io/enpal/enpal-ai-kit` (public) maintained by the image-build pipeline
- No new external runtime dependencies for the CLI itself
