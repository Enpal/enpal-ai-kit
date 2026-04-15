# Exploration: install-enpalspec-devcontainer

**Date**: 2026-04-10
**Status**: complete

## Context

Exploring how `enpaldev` (the devcontainer bootstrapper CLI) should install `enpalspec`
globally into the generated devcontainer, fetching directly from GitHub:
`npm install -g https://github.com/Enpal/enpalspec`

The goal is that after `enpaldev init` runs and stamps the devcontainer template into a
project, the resulting devcontainer should have `enpalspec` available as a global CLI tool.

## Rounds

### Round 1 — Design space mapping

**Q: Always-on or conditional?**
Always-on. `enpalspec` is a meta-tool for all Enpal devs, not a language runtime. No
analyzer needed; every stamped devcontainer gets it.

**Q: Where should the install live — Dockerfile RUN or postCreateCommand?**
Dockerfile template (baked into image layer). Cached on rebuild, follows the existing
patcher pattern. No new patcher needed — add directly to the base template.

**Q: Version pinning?**
Latest main branch is acceptable for now (`https://github.com/Enpal/enpalspec`).

**Q: Node.js in base image?**
Not present. Must be added to the base template so `enpalspec` has a runtime.

**Q: Which Node LTS?**
Node 22 (current LTS). Also update the patcher's fallback from 20 → 22 for consistency.

## Insights & Decisions

1. **Always-on install**: enpalspec is installed in every devcontainer unconditionally.
   No new analyzer or conditional logic required.

2. **Bake into base Dockerfile template**: Add Node 22 + enpalspec as a `USER root` /
   `RUN` / `USER vscode` block directly in `packages/cli/templates/Dockerfile`, above
   the `# ---- [enpaldev] patch zone ----` boundary. No new patcher.

3. **Node patcher interaction is safe**: The Node.js patcher appends a version-specific
   block in the patch zone (below the base template block). Later Docker layers win, so
   a project requiring Node 22 gets Node 22; non-Node projects get Node 22 from the base
   (sufficient for enpalspec). No duplication issue.

4. **Node 22 everywhere**: Use Node 22 in both the base template and as the patcher
   fallback (`extractNodeMajor` and `nodeBlock` in `dockerfile.ts`).

5. **Single combined RUN layer**: Install Node and enpalspec in one `RUN` command to
   minimise image layers and keep layer caching efficient.

## Open Questions

- Should enpalspec be version-pinned in future (e.g. `#v1.0.0` tag)?
  Deferred — latest main is acceptable for now.
- Should `patchDockerfile` skip appending a Node block when the base template already
  provides Node 22 and the project also targets Node 22 (exact match, no upgrade needed)?
  Deferred — redundant reinstall is harmless and logic complexity not worth it yet.
