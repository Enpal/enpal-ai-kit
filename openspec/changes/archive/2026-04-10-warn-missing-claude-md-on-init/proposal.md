## Why

`enpaldev init` sets up a Claude Code-first devcontainer but leaves the project without a `CLAUDE.md`, meaning enpalspec and Claude Code have no project context to work from. A lightweight advisory check at init time surfaces this gap immediately rather than silently.

## What Changes

- After devcontainer files are written, `init` checks whether `CLAUDE.md` exists in the project root.
- If absent, emits a `log.warn` prompting the user to create one with references to their architecture docs.
- Advisory only — no file is written, no template is stamped.

## Capabilities

### New Capabilities

- `claude-md-presence-check`: Post-write check in the init command that warns when `CLAUDE.md` is missing from the project root.

### Modified Capabilities

_(none)_

## Impact

- `src/commands/init.ts` — one additional `existsSync` check and `log.warn` call
- No new dependencies
- New test file: `src/commands/init.claudemd.test.ts`
