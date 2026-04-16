## Context

`enpaldev` is an internal CLI that stamps canonical devcontainer templates into brownfield projects. Its Dockerfile template installs `@enpal/enpalspec` from a private GitHub package, requiring a GitHub token — a barrier for internal non-devs (PMs, analysts, data scientists) who don't have one. We want an OSS sibling CLI, `enpal-ai-kit`, that delivers the same Claude Code devcontainer experience with zero auth requirements.

The codebase is already largely decoupled from Azure: the base image is public MCR and `az` CLI checks were removed in a prior change. The only remaining private dependency is the `@enpal/enpalspec` GitHub package install in the Dockerfile template, and the `enpalspec init` next-steps hint in the `init` command output.

## Goals / Non-Goals

**Goals:**
- Zero auth barriers: no GitHub token, no `az login`, no private registry pull
- Single `npx enpal-ai-kit init` stamps a working Claude Code devcontainer
- GitHub Actions CI (free for public repos, no Azure account needed)
- Retain full stack-detection behavior (dotnet, compose analyzers) unchanged
- Cleanly deployable as a standalone public npm package

**Non-Goals:**
- Sharing source code as an npm dependency between `enpaldev` and `enpal-ai-kit` (copy, not import)
- Making `enpalspec` optional or configurable (it ships in every container, always)
- Any changes to the existing `enpaldev` package

## Decisions

### 1. Build and publish our own base image to `ghcr.io/enpal/enpal-ai-kit:latest`

**Context:** `ghcr.io/anthropics/claude-code:latest` does not exist — Anthropic does not publish a public devcontainer base image to GHCR. We build our own.

**Chosen over:** keeping the current `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` approach in the stamped Dockerfile (which would still require the Dockerfile template to contain all manual installs).

A GitHub Actions image-build pipeline builds from `mcr.microsoft.com/devcontainers/base:ubuntu-24.04`, installs Node.js, Claude Code CLI (`npm install -g @anthropic-ai/claude-code`), enpalspec, `gh`, `git-delta`, `fzf`, `jq`, zsh, and the network firewall script — matching the existing enpaldev Dockerfile stack exactly. The result is published to `ghcr.io/enpal/enpal-ai-kit:latest` as a public GHCR package. The stamped Dockerfile template becomes a single `FROM ghcr.io/enpal/enpal-ai-kit:latest` line with nothing else.

### 2. Container user: `vscode` (MCR base default)

**Chosen over:** switching to `node`.

`mcr.microsoft.com/devcontainers/base:ubuntu-24.04` pre-creates the `vscode` user (UID 1000) and sets up `/home/vscode/`. Since the base image is built from MCR — not from an Anthropic-published image — `vscode` is the natural non-root user. Renaming it to `node` would require extra `useradd`/`usermod` steps in `base/Dockerfile` with no user-facing benefit. Home dir is `/home/vscode/`; the `~/.claude` named-volume mount target is `/home/vscode/.claude`.

### 3. Separate repo (not a second `packages/kit/` in this monorepo)

**Chosen over:** monorepo second package with shared analyzers/patchers.

Clean OSS story: independent versioning, own `package.json`, own CHANGELOG. Avoids releasing `enpaldev` workspace changes to the public repo. The analyzers and patchers are pure functions with no external deps — copying them is zero-cost maintenance until the OSS version diverges significantly.

### 4. Bake enpalspec into the base image (not the stamped Dockerfile)

**Chosen over:** keeping `RUN npm install -g @enpal/enpalspec` in the stamped Dockerfile template.

Since we control the image build, enpalspec can be installed once in the base image rather than re-installed on every `docker build` in the user's project. This makes the stamped Dockerfile a single `FROM` line — no installs, nothing to maintain or update in user repos.

### 5. Remove enpalspec next-steps hint from init output

`@enpal/enpalspec` is installed globally in the container via the Dockerfile. The hint ("run `enpalspec init` next") was there to remind users to install it — once it's pre-installed, the hint is noise. The success banner already lists the created files; no additional note is needed.

### 6. GitHub Actions CI

**Chosen over:** reusing `azure-pipelines.yml`.

GitHub Actions is the standard for public OSS, free on public repos, and requires no Azure account or service connection for external contributors. The workflow mirrors the Azure Pipelines steps (install → build → test) without JUnit publishing (GitHub Actions surfaces test output natively).

## Risks / Trade-offs

- **MCR base image changes** → `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` is a floating tag; a breaking upstream change could break our image build. Mitigation: pin to a specific MCR digest for production builds; the weekly rebuild catches OS security patches while the pinned digest prevents surprise breakage.

- **`@enpal/enpalspec` npm publish lag** → If the public npm package lags behind the GitHub package version, the baked-in enpalspec in the base image will be stale until the next image rebuild. Mitigation: document and automate the npm publish step; trigger an image rebuild as part of the enpalspec release process.

- **GHCR token for image push** → The image-build pipeline requires a GitHub token with `packages: write` permission. Mitigation: use `GITHUB_TOKEN` from the Actions context (automatically available); no additional secrets needed for pushes from within the same org.

- **Copied analyzers/patchers diverge** → Without a shared package, bug fixes or new detections added to `enpaldev` must be manually ported to `enpal-ai-kit`. Mitigation: acceptable for v1; create a shared `@enpal/devcontainer-utils` package if divergence becomes painful.

## Repo Layout

`enpal-ai-kit` is a flat package (not a monorepo). Files live at the repo root:

```
/
  package.json       ← name: "enpal-ai-kit", type: "module" (for .cjs output)
  tsconfig.json
  tsup.config.ts     ← publicDir: "templates", onSuccess: chmod +x dist/index.cjs
  vitest.config.ts
  .gitignore
  src/
    index.ts
    analyzers/
    patcher/
    builders/
    commands/
  templates/          ← copied to dist/ root by tsup publicDir
    Dockerfile
    devcontainer.json
    .zshrc
  base/
    Dockerfile        ← builds the GHCR base image
  .github/
    workflows/
      ci.yml
      image-build.yml
```

The initial commit imported the enpaldev monorepo layout (`packages/cli/`). Implementation migrates to this flat structure, removing `packages/`, `pnpm-workspace.yaml`, and `azure-pipelines.yml`.

## Migration Plan

No migration path for existing `enpaldev` users — `enpal-ai-kit` is a new CLI, not a replacement or upgrade. Existing `enpaldev` users continue unchanged.

First-time setup:
1. ~~Create new GitHub repo `enpal-ai-kit` (public) under the Enpal org~~ ✅ Already exists at `github.com/Enpal/enpal-ai-kit` — the devcontainer workspace IS this repo
2. Scaffold `package.json`, `tsconfig.json`, `tsup.config.ts` matching `enpaldev` structure (flat, not monorepo)
3. Copy `src/analyzers/`, `src/patcher/`, `src/commands/init.ts`, template files — apply changes per spec
4. Add CLI build/test workflow (`.github/workflows/ci.yml`)
5. Add base image Dockerfile (`base/Dockerfile`) and image-build workflow (`.github/workflows/image-build.yml`); enable GHCR package visibility to public
6. Trigger first image build manually (`workflow_dispatch`) to publish `ghcr.io/enpal/enpal-ai-kit:latest` before first CLI release
7. Publish CLI to npm as `enpal-ai-kit`

## Open Questions

- Should the stamped Dockerfile template pin to a specific digest of `ghcr.io/enpal/enpal-ai-kit` rather than `latest`, to prevent silent breakage when the base image is rebuilt with a newer enpalspec or tool version? (Deferred to post-v1 — acceptable for internal non-dev audience.)
- Should an `enpalspec` version bump in the base image trigger a new image rebuild automatically? (Deferred — manual rebuild acceptable for v1.)
