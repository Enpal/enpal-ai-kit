## Why

The `enpalspec` CLI is a core Enpal developer tool, but it is not available inside
devcontainers stamped by `enpaldev init`. Developers must install it manually after
container creation, creating friction and inconsistency across environments.

## What Changes

- The base Dockerfile template gains a `USER root` / `RUN` / `USER vscode` block that
  installs Node.js 22 and `enpalspec` (via `npm install -g`) before the patch zone.
- The `patchDockerfile` Node.js fallback version is updated from `20` → `22` for
  consistency with the new base template.

## Capabilities

### New Capabilities

- `base-template-tools`: Installing Node 22 and `enpalspec` globally in the base
  Dockerfile template so every stamped devcontainer has the tool available at container
  start, with no post-creation step required.

### Modified Capabilities

- `dockerfile-patcher`: The Node.js fallback version in `patchDockerfile` changes from
  `20` to `22` to stay consistent with the base template's Node version.

## Impact

- `packages/cli/templates/Dockerfile` — new RUN block added above patch zone
- `packages/cli/src/patcher/dockerfile.ts` — fallback `"20"` → `"22"` (two locations)
- `packages/cli/src/patcher/dockerfile.test.ts` — test assertions for fallback updated
- No new runtime dependencies; no CLI interface changes; no breaking changes
