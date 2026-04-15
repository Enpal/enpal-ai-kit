---
name: readme-devcontainer-tooling-feedback
description: Explore feedback: missing README, claude settings permissions for enpalspec, and --network discoverability
type: exploration
date: 2026-04-14
---

# Exploration: readme-devcontainer-tooling-feedback

**Date**: 2026-04-14
**Topic**: Address three pieces of feedback — README, claude settings permissions, --network UX

## Context

Feedback received on the enpaldev project:

1. **No README** — the repo has no README.md. Users have no entry point for understanding what
   the tool does, how to install it, or how to run it.

2. **Claude settings permissions** — the devcontainer installs both `claude` and `enpalspec`.
   Claude's settings.json should probably allow `enpalspec *` so Claude agents can run enpalspec
   commands without prompting for permission.

3. **--network discoverability** — the `--network` flag was made optional in a recent PR
   (PR 102154), but users don't know it exists. Question: should it be included in the
   interactive flow, have a sensible default, or be better documented?

### Current state
- `.claude/settings.json` has permissions for `npm run test *` and denies `az *`, `ssh *`, etc.
  No `enpalspec *` permission yet.
- `enpaldev init` has `--network <name>` / `-n` as a CLI arg, but there is no interactive prompt
  for it — users must know to pass it upfront.
- The devcontainer template bakes in Node 22 + `npm install -g https://github.com/Enpal/enpalspec`.

## Rounds

### Round 1 — Three feedback items

**Q: --network UX — keep flag-only, always prompt, or prompt only when Compose detected?**
A: Keep the flag AND add an interactive prompt, but only when Compose is detected. Compose is the scenario where a shared Docker network is most commonly needed.

**Q: Claude settings — add `"Bash(enpalspec *)"` to `.claude/settings.json` allow list?**
A: Yes. Project-level settings.json is the right place (applies to all devs, checked into repo).

**Q: README scope — minimal install + usage, or broader (architecture, contributing)?**
A: Minimal — install + usage only.

## Insights & Decisions

1. **`--network` interactive prompt (Compose-conditional)**: when `analysis.compose` is true,
   prompt `"Docker network name? (leave blank to skip)"`. The `--network` flag still works as
   a non-interactive override. If the flag is provided, skip the prompt. If the user leaves the
   prompt blank, no network entry is injected.

2. **Claude settings permission**: add `"Bash(enpalspec *)"` to the `allow` array in
   `.claude/settings.json`. No other changes.

3. **README**: create `README.md` at repo root. Contents: one-liner description, install
   (`npx` / `npm install -g`), usage (`enpaldev init [--network <name>]`), what gets generated,
   stack detection summary, and `--network` option explanation.

## Open Questions

- Should the interactive network prompt show a placeholder (e.g. `enpaldev-shared`) to hint at
  the expected format, or leave it blank? Minor UX detail — deferred to implementation.
