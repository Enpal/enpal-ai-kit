## Context

`base/Dockerfile` is the source for `ghcr.io/enpal/enpal-ai-kit:latest`, a public multi-arch (amd64 + arm64) devcontainer base image. It pre-bakes Claude Code, enpalspec, and supporting CLI tools so that consuming projects have zero auth barriers. Node.js 22 LTS is already present, and `@enpal/enpalspec` is already installed as root via `npm install -g`. The image build is triggered by GitHub Actions on push to `main` (path filter `base/**`), on a weekly schedule, and via `workflow_dispatch`.

## Goals / Non-Goals

**Goals:**
- Add `@openai/codex` to the base image, pinned and Renovate-managed
- Keep the install pattern consistent with enpalspec (root, npm global, `/usr/local/bin`)
- Validate the install at build time with a smoke-test RUN layer
- Bump `CLAUDE_CODE_VERSION` to `2.1.187`
- Consolidate the `USER root` block to minimize layer switches

**Non-Goals:**
- Bumping `FZF_VERSION`, `GIT_DELTA_VERSION`, or `ZSH_IN_DOCKER_VERSION` (Renovate handles these)
- Changes to the CLI stamper, templates, analyzers, or patchers
- Providing `OPENAI_API_KEY` at build time (runtime concern only)
- Modifying CI/CD workflow files

## Decisions

### D1 — npm global install as root

Install `@openai/codex` via `npm install -g @openai/codex@${CODEX_VERSION}` under `USER root`. This places the binary at `/usr/local/bin/codex`, accessible to the `vscode` user without any `PATH` changes.

**Alternatives considered:**
- Install as `vscode` user: binary lands in `/home/vscode/.local/bin` (already on PATH), but requires a `USER vscode` switch mid-layer and diverges from the enpalspec install pattern.
- `npx @openai/codex` at runtime: no baked binary; awkward DX and adds npm network call at every invocation.
- Direct binary from GitHub releases: more complex arch-aware logic already done for fzf/delta; unnecessary when npm works.

### D2 — Pin with Renovate datasource comment

Add above the `RUN` line:
```dockerfile
# renovate: datasource=npm depName=@openai/codex
ARG CODEX_VERSION=0.142.0
```
Consistent with every other pinned tool. Renovate will open a PR when a new version publishes to npm.

### D3 — Combine enpalspec + codex into one USER root block

Current pattern: separate `USER root` / install / `USER vscode` blocks. Merging into one block:
```dockerfile
USER root
RUN npm install -g @enpal/enpalspec@${ENPALSPEC_VERSION} \
    && npm install -g @openai/codex@${CODEX_VERSION}
RUN codex --version
USER vscode
```
Fewer `USER` switches = fewer Docker layer boundaries = better cache reuse when either package version changes.

### D4 — Smoke-test layer

`RUN codex --version` immediately after install. If the npm install silently succeeds but the binary isn't executable or has a missing peer, the build fails fast rather than at container startup.

## Risks / Trade-offs

- **Codex CLI startup time in container**: Codex may shell out to Node with a cold-start overhead. This is a runtime DX concern, not a build concern. → No mitigation needed at this layer.
- **Package size increase**: `@openai/codex` and its deps add to image size. → Acceptable; image already includes Claude Code which is similarly sized.
- **Renovate delay on Codex updates**: Renovate runs on a schedule; security fixes to Codex won't be instant. → Same trade-off accepted for all other pinned tools; acceptable.
- **`codex --version` may require network or fail in air-gapped builds**: If Codex's `--version` flag triggers any network call, the smoke-test layer fails in restricted CI environments. → Investigate; if needed, replace with `codex --help` or just `which codex`.

## Migration Plan

1. Edit `base/Dockerfile`: add `CODEX_VERSION` ARG, merge install block, add smoke test, bump `CLAUDE_CODE_VERSION`.
2. Build locally to verify: `docker build base/ --platform linux/amd64 -t test-codex` and confirm `codex --version` exits 0.
3. Open PR targeting `main` with `base/**` changes — CI triggers the image build workflow automatically.
4. On merge, the workflow publishes the new `latest` tag to GHCR.

**Rollback:** revert the commit; CI publishes the prior image layers on next push or manual `workflow_dispatch`.

## Open Questions

- Does `codex --version` work offline / in a sandboxed build environment, or should the smoke test use `which codex` instead? (Verify during implementation.)
