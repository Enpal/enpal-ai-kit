## 1. Builder

- [x] 1.1 Create `src/builders/claude-settings.ts` with `buildClaudeSettings() → string` — returns the fixed JSON with `permissions.allow`, `permissions.deny`, and `disableBypassPermissionsMode: "disable"`
- [x] 1.2 Write `src/builders/claude-settings.test.ts` covering: valid JSON output, complete allow list, complete deny list, bypass mode disabled

## 2. Init Command Integration

- [x] 2.1 In `src/commands/init.ts`, import `buildClaudeSettings` and add a write step after the devcontainer files: check for `.claude/settings.json`, skip if present, write if absent
- [x] 2.2 Update the outro success banner in `src/commands/init.ts` to include `.claude/settings.json` when it was written (omit when skipped)

## 3. Tests

- [x] 3.1 Add integration-style test for the init write step: settings file created when absent
- [x] 3.2 Add integration-style test: settings file not overwritten when already present
- [x] 3.3 Add test: settings file not listed in banner when skipped
