# Exploration: OSS enpal-ai-kit

**Date:** 2026-04-15
**Linked change:** none

## Context

`enpaldev` is an internal Enpal CLI that stamps canonical devcontainer templates into brownfield projects. The user wants to create an OSS sibling called `enpal-ai-kit` that removes internal tooling dependencies (enpalspec) and allows non-developers (PMs, analysts, data scientists) to spin up a Claude Code devcontainer without needing `az login` or similar auth steps.

The codebase is already largely de-Azured — the base image was migrated from a private Azure ACR image to Microsoft's public MCR (`mcr.microsoft.com/devcontainers/base:ubuntu-24.04`). The remaining coupling is to `@enpal/enpalspec` (private GitHub package installed in the Dockerfile template and hinted in the CLI).

---

## Observations

### Current state: what's Enpal-specific?

```
enpaldev
├── Dockerfile template        → installs @enpal/enpalspec (private GitHub pkg)
├── devcontainer.json template → claude-code ext, gh mounts, enpalspec hints
├── init.ts (command)          → "Next steps: run enpalspec init" hint
├── azure-pipelines.yml        → CI is Azure Pipelines (not GitHub Actions)
└── package.json (CLI)         → name: "enpaldev", bin: "enpaldev"
```

No `az` login code exists in the current implementation — it was designed out in an earlier archived change. The "az barrier" concern is already resolved at the code level.

### What non-devs actually face today

Even with `az` removed, barriers remain for non-technical users:

```
BARRIER LADDER (bottom = easiest, top = hardest)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5. Understanding what a devcontainer IS
4. Installing VS Code + Dev Containers extension
3. Running `npx enpal-ai-kit init` in a terminal
2. Having Docker Desktop running
1. Having a project folder to run it in
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The current CLI eliminates auth barriers but not
the conceptual or tooling barriers above.
```

### Architecture delta: enpaldev → enpal-ai-kit

```
KEEP                          REMOVE / REPLACE
──────────────────────────    ──────────────────────────────
Core layer architecture       @enpal/enpalspec dep + install
  analyzers/ (pure)           enpalspec "next steps" hint
  patcher/ (pure)             azure-pipelines.yml → GH Actions
  commands/ (I/O)             "enpaldev" name/bin
Template system (tsup)        Private GitHub pkg auth
  devcontainer.json           Enpal-internal mounts (optional)
  Dockerfile (MCR base)
  .zshrc
@clack/prompts + citty
vitest + tsup build
```

### The Dockerfile today — enpalspec install is the only private dependency

```dockerfile
# Dockerfile (relevant section)
RUN npm install -g @enpal/enpalspec  # ← private GitHub package, needs auth
```

This is the **only auth-requiring step** in the entire template. Removing it (or replacing with a public equivalent / removing entirely) fully decouples the OSS version.

### What `enpal-ai-kit` would actually deliver

A zero-auth, zero-internal-dependency CLI that stamps a Claude Code devcontainer:

```
npx enpal-ai-kit init
  ↓
.devcontainer/
  Dockerfile      ← MCR base + optional .NET SDK
  devcontainer.json ← Claude Code extensions, tools, mounts
  .zshrc          ← fzf, fnm, git-delta config
```

Target persona: anyone with Docker Desktop + VS Code who wants a ready-made Claude Code environment — no Enpal account, no Azure, no private registries.

---

## Rounds

## Round 1 — Scope & Identity

### Q1.1 — What does "non-dev" mean in practice?

Who is the primary persona for enpal-ai-kit — and does that change what the CLI needs to do?

- [x] Internal non-devs first (PMs, analysts, data scientists at Enpal) ← recommended: matches "OSS but Enpal-contextual" — can still ship Claude Code + Enpal workflows without enpalspec
- [ ] Fully external OSS audience (anyone on GitHub)
- [ ] Both simultaneously from day one

> **Your answer / freetext:**
>

### Q1.2 — Relationship to enpaldev

Should enpal-ai-kit be a fork/separate repo, or a build-time variant of the same monorepo?

- [x] Separate repo, maintained independently ← cleanest OSS story, separate versioning
- [ ] Same monorepo, second package (`packages/kit/`) ← recommended: shares analyzers/patchers, single test suite, avoids drift
- [ ] Same package, feature-flagged at runtime

> **Your answer / freetext:**
>

### Q1.3 — What happens to enpalspec in the template?

The Dockerfile installs `@enpal/enpalspec` (private). For OSS users this breaks. What replaces it?

- [ ] Remove entirely — kit version ships without enpalspec ← recommended: cleanest, no private dep; power users can install it separately
- [ ] Replace with a public stub or no-op placeholder
- [ ] Make it optional / skippable via a prompt or flag (`--no-enpalspec`)

> **Your answer / freetext: install it rom https://www.npmjs.com/package/@enpal/enpalspec**
>

### Q1.4 — Should the kit devcontainer still be Claude Code-centric?

The current template installs Claude Code natively and mounts `~/.claude`. Is that still the value prop, or should it be more generic?

- [x] Yes, Claude Code is the core value — keep it as-is ← recommended: the whole point is an AI-ready container
- [ ] Make it optional (flag or prompt: "install Claude Code?")
- [ ] Fully generic, no AI tools pre-installed

> **Your answer / freetext:**
>

## Round 2 — Dockerfile & Template Architecture

### Q2.1 — What goes on top of `ghcr.io/anthropics/claude-code:latest`?

> ⚠️ **Correction (2026-04-15):** `ghcr.io/anthropics/claude-code:latest` does not exist. Anthropic does not publish a public devcontainer base image to GHCR. The questions below have been superseded by Round 3, which covers building and publishing our own base image. Answers below are preserved for context only.

The Anthropic base already ships: Node.js 20, Claude Code, gh CLI, git-delta, fzf, jq, zsh, network caps + firewall script. The new Dockerfile only needs to layer on top. What's the right set of additions?

- [x] enpalspec (npm) only — keep the Dockerfile as thin as possible ← recommended: base already provides everything else; YAGNI on extra tools
- [ ] enpalspec + Oh My Zsh + custom .zshrc (match current enpaldev experience)
- [ ] enpalspec + pnpm + build tools (match current enpaldev Dockerfile more closely)

> **Your answer / freetext:**
>

### Q2.2 — What user does the container run as?

The Anthropic base uses `node` user; the current enpaldev template uses `vscode`. This affects the home dir for enpalspec config and mount paths.

- [x] Stay on `node` (Anthropic default) ← recommended: avoids fighting upstream defaults; simpler
- [ ] Switch to `vscode` for compatibility with existing enpaldev users
- [ ] Make it configurable

> **Your answer / freetext:**
>

### Q2.3 — Custom `.zshrc` — keep or drop?

The current template ships a `.zshrc` with fnm, fzf, git-delta config, aliases (fd=fdfind, claude-yolo), and Oh My Zsh plugins. The Anthropic base already has zsh set up (but more minimally). Should enpal-ai-kit include a custom `.zshrc`?

- [x] Keep the current `.zshrc` (good developer ergonomics for the non-dev persona too)
- [ ] Drop it — base zsh config is sufficient, reduces maintenance surface ← recommended: non-devs won't use advanced shell features anyway
- [ ] Trim it to just the aliases (claude-yolo, etc.) most useful for the AI-kit persona

> **Your answer / freetext:**
>

### Q2.4 — What does `enpal-ai-kit init` still do?

With a simpler Dockerfile (FROM base + enpalspec), how much does the CLI's `init` command still need to do? Analyzers and patchers exist to add `.NET SDK` and Docker network config.

- [x] Keep analyzers + patchers — they're still valid for brownfield projects ← recommended: a non-dev's project might have .NET; zero cost to keep
- [ ] Strip to a pure template-stamper — no detection, just copy files
- [ ] Add a new "guided mode" prompt chain for non-devs (explain each choice)

> **Your answer / freetext:**
>

### Q2.5 — CI for the new repo

The current repo uses Azure Pipelines. The OSS repo should use something publicly runnable.

- [x] GitHub Actions ← recommended: standard for public OSS, free for public repos, no account needed
- [ ] Keep Azure Pipelines (simpler migration)
- [ ] No CI at first — ship fast, add later

> **Your answer / freetext:**
>

## Round 3 — Image Build Pipeline (correction to Round 2)

`ghcr.io/anthropics/claude-code:latest` does not exist. We need to build and publish our own "Claude Code ready" base image to GHCR, then use that image as the `FROM` in the stamped Dockerfile template.

### Q3.1 — What is the source Dockerfile for the base image?

Starting point for the image we build and publish. Current `enpaldev` already has a working Dockerfile; the question is whether to reuse it or write a new one from scratch.

- [x] Start from `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` and install Claude Code CLI (`npm install -g @anthropic-ai/claude-code`), enpalspec, and the tools currently in the enpaldev Dockerfile (Node, gh, git-delta, fzf, jq, zsh, network firewall script) ← recommended: known working stack, no guesswork
- [ ] Start from a minimal Ubuntu and install everything from scratch
- [ ] Reuse the current enpaldev Dockerfile template as-is and just add Claude Code CLI

> **Your answer / freetext:** defaults work

### Q3.2 — Where is the published image hosted?

GHCR namespace for the base image.

- [x] `ghcr.io/enpal/enpal-ai-kit:latest` ← cleanest: same name as the CLI; public GHCR package under the Enpal org
- [ ] `ghcr.io/enpal/claude-code-base:latest` ← more descriptive of what it is; separates base from CLI identity
- [ ] `ghcr.io/enpal/enpaldev-base:latest` ← ties it back to enpaldev naming, less clean for OSS

> **Your answer / freetext:** defaults work

### Q3.3 — Should enpalspec be baked into the base image, or installed in the stamped Dockerfile?

If enpalspec is in the base image (built and published by the pipeline), the stamped Dockerfile is just a bare `FROM`. If not, the stamped Dockerfile still has `RUN npm install -g @enpal/enpalspec`.

- [x] Bake enpalspec into the base image ← stamped Dockerfile is a single `FROM` line; simpler for end users; we control the image so we control enpalspec version
- [ ] Keep enpalspec in the stamped Dockerfile — base image is Claude Code + tools only; enpalspec version is resolved at `docker build` time

> **Your answer / freetext:** defaults work

### Q3.4 — What triggers the image-build pipeline?

- [x] Push to `main` when the base Dockerfile changes + weekly scheduled rebuild ← recommended: catches source changes fast; weekly rebuild pulls in OS/npm security patches
- [ ] Push to `main` only (no schedule) — simpler, no stale image concern since we control the source
- [ ] Manual trigger only (`workflow_dispatch`) — maximum control, lowest noise

> **Your answer / freetext:** defaults work

---

## Insights & Decisions

_Decision:_ Primary persona is internal non-devs (PMs, analysts, data scientists at Enpal) — _Reason:_ Scopes the v1 surface area; these users know the Enpal context without needing external onboarding docs.

_Decision:_ `enpal-ai-kit` lives in a separate, independently-versioned repo — _Reason:_ Cleanest OSS story; no shared release cadence or pnpm workspace coupling with `enpaldev`.

_Decision:_ ~~Base image is `ghcr.io/anthropics/claude-code:latest`~~ — **SUPERSEDED**: this image does not exist. Anthropic does not publish a public devcontainer base image to GHCR.

_Decision:_ Build and publish a base image to `ghcr.io/enpal/enpal-ai-kit:latest` via GitHub Actions — _Reason:_ Without a public Anthropic image, we build our own. Source: `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` + Node.js, Claude Code CLI (`@anthropic-ai/claude-code`), enpalspec, gh, git-delta, fzf, jq, zsh, and network firewall script. This matches the existing enpaldev Dockerfile stack exactly.

_Decision:_ Bake `@enpal/enpalspec` into the published base image — _Reason:_ We control the image build; including enpalspec makes the stamped Dockerfile a single `FROM` line with no additional installs. End-user `docker build` is faster and simpler.

_Decision:_ Stamped Dockerfile template is `FROM ghcr.io/enpal/enpal-ai-kit:latest` only (no additional `RUN` layers) — _Reason:_ Everything is already in the base image; patcher blocks are still appended below the boundary comment for .NET/Compose detection, but the base `FROM` has no manual installs.

_Decision:_ Image-build pipeline triggers on push to `main` (Dockerfile source changes) and on a weekly schedule — _Reason:_ Catches source changes immediately; weekly rebuild pulls in OS and npm security patches without manual intervention.

_Decision:_ Container runs as `node` user (Anthropic default) — _Reason:_ Avoids fighting upstream defaults; home dir, mount paths, and permissions stay consistent with the upstream devcontainer.

_Decision:_ Ship the current `.zshrc` template unchanged — _Reason:_ Good ergonomics for all personas, including non-devs; `claude-yolo` alias and fzf integration are immediately useful.

_Decision:_ Keep all analyzers (`dotnet`, `compose`) and patchers (`patchDockerfile`, `patchDevcontainer`) — _Reason:_ Zero cost to keep; non-dev projects can still have .NET or Compose and benefit from automatic detection.

_Decision:_ Remove the enpalspec "next steps" hint from the `init` command output — _Reason:_ `enpalspec` is already in the container; the hint is redundant and Enpal-internal flavored.

_Decision:_ CI uses GitHub Actions — _Reason:_ Standard for public OSS, free for public repos, no Azure account or subscription needed for external contributors.

_Decision:_ `devcontainer.json` template keeps Claude Code extension, NET_ADMIN/NET_RAW caps, and `~/.claude` mount — _Reason:_ These are required for Claude Code sandbox networking and config persistence; they exist in the Anthropic upstream reference too.
