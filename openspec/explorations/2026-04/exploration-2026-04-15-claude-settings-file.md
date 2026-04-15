# Exploration: Claude Settings File

**Date:** 2026-04-15
**Author:** Jacob Hadra
**Status:** In progress

## Context

`enpaldev init` currently stamps three files:
- `.devcontainer/devcontainer.json` — mounts a named volume to `/home/vscode/.claude`, sets `CLAUDE_CONFIG_DIR`
- `.devcontainer/Dockerfile` — installs tools, patches for .NET
- `.devcontainer/.zshrc` — shell config, aliases, history

The container already has Claude Code installed (via the `anthropic.claude-code` VS Code extension) and
a persistent volume for per-user Claude config. But it does **not** stamp any Claude settings file into
the project — no `.claude/settings.json` at the project root.

The question: should it?

## Rounds

### Round 1

**Q: Specific use case?** → Pre-populate permissions (so devs aren't constantly prompted)

**Q: Version-controlled?** → Yes — project-layer `.claude/settings.json`, committed to git

**Q: Content?** → Opinionated defaults with a fixed baseline + stack-aware additions

**Q: npm scope?** → `npm run *` + `npm install *` + `npm ci`

**Q: dotnet scope?** → `dotnet build`, `dotnet test`, `dotnet run`

**Q: dotnet conditional?** → Always include (simpler, no stack-detection branch needed)

## Insights & Decisions

- Stamp `.claude/settings.json` at project root (not inside `.devcontainer/`)
- **Skip if file already exists** — no overwrite prompt, no clobber
- Allow list (always): `enpalspec *`, `npm run *`, `npm install *`, `npm ci`, `dotnet build/test/run *`, `Read(~/.zshrc)`
- Deny list (always): az CLI ×4 forms, SSH read/write/exec ×3, secrets/env ×3
- `disableBypassPermissionsMode: "disable"` — bypass flag cannot override deny rules
- Dropped: telemetry env var, attribution block
- Implementation: `buildClaudeSettings() → string` (builder, not patcher — no base template needed)
- Output added to the `outro` success banner alongside the other three files

## Open Questions

- Should `.claude/settings.local.json` be added to `.gitignore` automatically? (out of scope for now)
