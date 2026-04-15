## Context

`enpaldev init` writes `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile` then exits. The devcontainer template already installs `anthropic.claude-code` as a VS Code extension, making Claude Code a first-class tool in every bootstrapped project. `CLAUDE.md` is the primary mechanism Claude Code and enpalspec use to understand a project — without it, both tools operate without context.

## Goals / Non-Goals

**Goals:**
- Surface the missing `CLAUDE.md` immediately after init, when the user is already acting on the project setup.
- Keep the check advisory — the user decides what goes in their `CLAUDE.md`.

**Non-Goals:**
- Generating or templating a `CLAUDE.md` (content is project-specific).
- Checking for `claude.md` or `.claude/CLAUDE.md` variants (Linux filesystem is case-sensitive; `CLAUDE.md` is the canonical form).
- Blocking or failing init if `CLAUDE.md` is absent.

## Decisions

**Use `log.warn` from `@clack/prompts`**
Already imported; renders amber with a warning symbol. Semantically appropriate (advisory, not an error). Alternatives: `note()` (less visible), `log.error()` (wrong severity), adding `picocolors` (unnecessary dependency).

**Check after writing devcontainer files**
The warning appears as a follow-up to the primary task. Checking before would be premature — the user may be running init for the first time and hasn't had a chance to set up anything yet.

**`CLAUDE.md` in project root (`cwd`) only**
This is where Claude Code looks first and where enpalspec expects it. No recursive search.

## Risks / Trade-offs

- [Case sensitivity] `CLAUDE.md` check misses `claude.md` on case-insensitive filesystems (macOS) → Acceptable: `CLAUDE.md` is the documented Claude Code convention; users on macOS should follow it.
- [Noise] Users who intentionally omit `CLAUDE.md` see the warning on every init → Acceptable: init is not run frequently; the warning is one line.

## Open Questions

_(none)_
