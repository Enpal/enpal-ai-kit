## ADDED Requirements

### Requirement: Builder produces valid Claude settings JSON
The `buildClaudeSettings()` function SHALL return a JSON string representing a valid `.claude/settings.json` object with `permissions` and `disableBypassPermissionsMode` fields populated from a fixed baseline.

#### Scenario: Builder returns valid JSON
- **WHEN** `buildClaudeSettings()` is called
- **THEN** the return value is a valid JSON string that parses without error

#### Scenario: Allow list is complete
- **WHEN** `buildClaudeSettings()` is called
- **THEN** the `permissions.allow` array contains exactly: `"enpalspec *"`, `"npm run *"`, `"npm install *"`, `"npm ci"`, `"dotnet build *"`, `"dotnet test *"`, `"dotnet run *"`, `"Read(~/.zshrc)"`

#### Scenario: Deny list is complete
- **WHEN** `buildClaudeSettings()` is called
- **THEN** the `permissions.deny` array contains rules blocking az CLI (4 forms), SSH read/write/exec (3 forms), and secrets/env files (3 patterns)

#### Scenario: Bypass mode is disabled
- **WHEN** `buildClaudeSettings()` is called
- **THEN** `disableBypassPermissionsMode` is `"disable"`

---

### Requirement: Settings file is skipped when already present
The init command SHALL check for `.claude/settings.json` before writing and skip it silently if the file already exists.

#### Scenario: File absent — write proceeds
- **WHEN** `.claude/settings.json` does not exist in the project root
- **THEN** the file is created with the output of `buildClaudeSettings()`

#### Scenario: File present — write is skipped
- **WHEN** `.claude/settings.json` already exists in the project root
- **THEN** the file is not modified and no warning or prompt is shown
