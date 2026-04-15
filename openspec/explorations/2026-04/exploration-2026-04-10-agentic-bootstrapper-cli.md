# Exploration: Agentic Bootstrapper CLI

---
date: 2026-04-10
topic: agentic-bootstrapper-cli
status: active
---

## Context

Exploring the architecture of a cool, modern, Node-based CLI tool whose job is to bootstrap
agentic workflows (Claude Code, AI coding agents, etc.) into existing ("brownfield") projects.
The goal is to riff on high-level design — UX, architecture patterns, extension model,
what "bootstrapping" actually means here — before any formal proposal.

---

## Rounds

### Round 1 — Scope & Stack

**Scope (Layer 0 only):**
- `npx enpaldev init` — initialize a devcontainer
- Analyze project and suggest additions (.NET, Node detection)
- Enable shared network for Docker Compose access

**Runtime deps (2 max):**
- `@clack/prompts` — interactive UX, spinners, color (picocolors bundled)
- `citty` — subcommand routing + arg parsing (UnJS, TS-native, ~0 deps)

**Dev deps:** `typescript`, `tsup`, `@types/node`

**Language:** TypeScript

**Monorepo tool:** pnpm workspaces (no Turborepo, no Nx)

**Repo structure:**
```
packages/
  cli/
    src/
      index.ts
      commands/init.ts
      analyzers/dotnet.ts, node.ts, compose.ts
    tsup.config.ts
    tsconfig.json
    package.json   (name: "enpaldev", bin: ./dist/index.js)
pnpm-workspace.yaml
package.json       (private, workspaces root)
```

**Analyzers location:** inside `packages/cli/src` for now, extractable to `packages/core` later without API changes.

**Template base:** `enpalcoresrvsglobsccr.azurecr.io/core-plat/claude-dev-container:latest`
- Canonical `devcontainer.json` + `Dockerfile` live in `templates/` inside the CLI package
- `init` = stamp template + patch with detected additions (not generate from scratch)
- Templates shipped with the CLI via tsup asset copying (no runtime fetching)

**Dockerfile patching strategy:**
- .NET detected → append .NET SDK install block to Dockerfile
- Node detected → append Node.js install block to Dockerfile
- docker-compose detected → patch `runArgs` / network config in devcontainer.json

**Deferred:** devcontainer feature model, brownfield JSON merge strategy.

---

## Insights & Decisions

- Start with Layer 0 only: devcontainer bootstrapping
- Minimal dep philosophy: 2 runtime deps, lean on Node builtins for file I/O
- Monorepo from day one for flexibility, single package to start
- `@clack/prompts` covers the entire interactive init flow — no separate spinner/color lib needed
- Analyzers are simple file heuristics (no LLM needed at this layer)
- `tsup` as zero-config TS bundler — ideal for `npx`-distributable CLIs
- `init` is a template stamper + patcher, not a generator — canonical base image is `enpalcoresrvsglobsccr.azurecr.io/core-plat/claude-dev-container:latest`
- Templates live in `packages/cli/templates/` and are shipped with the CLI (no runtime fetching)
- `init` checks for `az` CLI presence early and warns (non-fatal) if missing — `initializeCommand` in the template requires it to pull the base image

---

## Open Questions

- Brownfield merge strategy: when `devcontainer.json` already exists, how do we merge without clobbering user config? (deferred)
- Devcontainer feature model: VS Code Features spec vs. raw Dockerfile instructions? (deferred)
- npm publish strategy: scoped (`@enpal/enpaldev`) vs unscoped (`enpaldev`)? Registry: npmjs or internal?
- Future `packages/core` extraction trigger: when does shared logic warrant its own package?
