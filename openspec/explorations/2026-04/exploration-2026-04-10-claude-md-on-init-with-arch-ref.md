# Exploration: CLAUDE.md on Init with Architecture Reference

**Date:** 2026-04-10
**Topic:** claude-md-on-init-with-arch-ref
**Status:** In progress

## Context

After `enpaldev init` copies devcontainer setup, user wants:
1. A `CLAUDE.md` file to be present in the project root
2. That CLAUDE.md includes a reference to an "architecture reference" document
3. The architecture reference is created inside the devcontainer using a "specific prompt"

Current init flow (from `src/commands/init.ts`):
```
enpaldev init
  → az CLI check
  → analyzeProject (stack detection)
  → confirm existing files
  → confirm write
  → write .devcontainer/devcontainer.json
  → write .devcontainer/Dockerfile
  → outro banner
```

The devcontainer template already installs `anthropic.claude-code` as a VS Code extension.
There is an `init-docs` skill in this repo that generates domain-driven docs.

---

## Rounds

**Round 1 — pivoted mid-session**

Started exploring auto-generation of an architecture reference inside the devcontainer.
User redirected: simpler advisory approach — just check and tell the user.

---

## Insights & Decisions

- **Check CLAUDE.md (uppercase only)** — Linux filesystem is case-sensitive; `CLAUDE.md` is the canonical Claude Code filename.
- **Advisory only, no file creation** — emit `log.warn` if absent; never write or template CLAUDE.md.
- **Placement** — check runs after devcontainer files are written, before `outro()`.
- **Styling** — `log.warn` (amber/yellow with warning symbol) from `@clack/prompts`; no new dependencies.
- **Message** — "No CLAUDE.md found. Create one at the project root and reference your architecture docs — enpalspec and Claude Code use it to understand your project."

## Open Questions

None — all resolved during session.
