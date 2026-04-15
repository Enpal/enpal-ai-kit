## Why

Three quality-of-life gaps surfaced in feedback: the repo has no README making the tool undiscoverable; Claude agents cannot run `enpalspec` commands without permission prompts; and the `--network` option is invisible unless a user already knows to pass it.

## What Changes

- Add `README.md` at repo root with minimal install, usage, and options docs
- Add `"Bash(enpalspec *)"` to the `allow` list in `.claude/settings.json`
- When Docker Compose is detected during `enpaldev init`, interactively prompt for a Docker network name (blank = skip); the `--network` flag continues to work as a non-interactive override

## Capabilities

### New Capabilities

- `readme`: Project README covering install (`npx` / global), usage (`enpaldev init [--network <name>]`), what gets generated, stack detection summary, and the `--network` option
- `claude-enpalspec-permission`: A single allow-list entry in `.claude/settings.json` granting Claude agents permission to run `enpalspec *` commands without prompting

### Modified Capabilities

- `configurable-network`: Extend the `--network` UX — add an interactive prompt when Compose is detected so the option is surfaced to every user in the scenario where it matters most. The `--network` flag (non-interactive override) is unchanged.
- `cli-init`: Update the outdated scenario that asserts Compose detection injects `--network=enpaldev-shared` — this was superseded by the configurable-network change but the spec was never updated. Also document the new Compose-conditional network prompt behaviour.

## Impact

- `packages/cli/src/commands/init.ts` — add `@clack/prompts` `text()` prompt in the Compose branch
- `.claude/settings.json` — one-line allow entry
- `README.md` — new file at repo root
- `openspec/specs/configurable-network/spec.md` — update requirements
- `openspec/specs/cli-init/spec.md` — fix stale scenario, add network-prompt scenario
