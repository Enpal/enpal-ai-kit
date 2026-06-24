## Why

The base image needs OpenAI Codex CLI available out of the box alongside Claude Code, giving developers a second AI coding assistant without any post-container setup. A `CLAUDE_CODE_VERSION` bump to `2.1.187` is included as part of a targeted "update all the things" pass.

## What Changes

- Add `CODEX_VERSION` ARG (`0.142.0`) with a Renovate datasource comment (`datasource=npm depName=@openai/codex`)
- Install `@openai/codex@${CODEX_VERSION}` via `npm install -g` (root, alongside enpalspec) so the binary lands in `/usr/local/bin`
- Combine the enpalspec + codex installs into one `USER root` block to reduce layer switches
- Add a `RUN codex --version` smoke-test layer immediately after install
- Bump `CLAUDE_CODE_VERSION` from `2.1.74` → `2.1.187`
- Leave `FZF_VERSION`, `GIT_DELTA_VERSION`, and `ZSH_IN_DOCKER_VERSION` at current values (Renovate will handle them)

## Capabilities

### New Capabilities

- `codex-install`: Bake `@openai/codex` into the base image with a pinned, Renovate-managed version ARG, root-level npm global install, and a build-time smoke test

### Modified Capabilities

<!-- No existing spec-level requirement changes -->

## Impact

- `base/Dockerfile`: ARG additions, RUN layer changes, USER block consolidation
- `.github/workflows/image-build.yml`: no changes required (existing triggers cover this)
- No CLI stamper changes; no template changes; no analyzer/patcher changes
- Downstream: any team pulling `ghcr.io/enpal/enpal-ai-kit:latest` will have `codex` available automatically on next pull
