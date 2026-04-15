## Why

`enpaldev init` sets up a persistent Claude config volume but leaves permissions unconfigured, meaning developers are constantly prompted to approve routine commands (npm, dotnet, enpalspec). Stamping a project-level `.claude/settings.json` with opinionated allow/deny rules eliminates that friction and encodes security guardrails (az CLI, SSH, secrets) as committed policy.

## What Changes

- `enpaldev init` stamps `.claude/settings.json` at the project root (alongside `.devcontainer/`)
- File is skipped silently if it already exists (no overwrite, no prompt)
- Always-on allow list: `enpalspec *`, `npm run *`, `npm install *`, `npm ci`, `dotnet build *`, `dotnet test *`, `dotnet run *`, `Read(~/.zshrc)`
- Always-on deny list: az CLI (4 forms), SSH read/write/exec (3 forms), secrets/env files (3 patterns)
- `disableBypassPermissionsMode: "disable"` — bypass flag cannot override deny rules
- New file path added to the `outro` success banner alongside the existing three files

## Capabilities

### New Capabilities

- `claude-settings-stamp`: Build and write a project-level `.claude/settings.json` with fixed allow/deny permission rules during `enpaldev init`

### Modified Capabilities

- `cli-init`: Init command gains a new write step and updated outro banner to include the settings file

## Impact

- New builder module: `src/builders/claude-settings.ts` (pure `() → string`, no I/O)
- Modified: `src/commands/init.ts` — call builder, write file if absent, update outro
- Output: `.claude/settings.json` in the target project root
- No new runtime dependencies
