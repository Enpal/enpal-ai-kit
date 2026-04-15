# Spec: CLI Init Command

## Requirement: Init command bootstraps devcontainer files
The `enpaldev init` command SHALL stamp a canonical `devcontainer.json` and `Dockerfile` into the `.devcontainer/` directory of the current working directory, patching both files based on results from the project analyzer. Network configuration is governed separately by the `--network` flag or interactive prompt — Compose detection alone does not inject a network entry.

### Scenario: Init in a clean project directory
- **WHEN** user runs `npx enpaldev init` in a directory with no `.devcontainer/` folder
- **THEN** `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile` are created from the bundled templates

### Scenario: Init completes with detected stack patches applied
- **WHEN** the project analyzer detects .NET, Node.js, or Docker Compose
- **THEN** the relevant Dockerfile install blocks and devcontainer.json patches are appended/merged before files are written

### Scenario: Compose detection does not inject network by default
- **WHEN** Docker Compose is detected and no `--network` flag is given and the user leaves the network prompt blank
- **THEN** the generated `devcontainer.json` has no `--network=` entry in `runArgs`

### Scenario: Network injected when user provides name at Compose prompt
- **WHEN** Docker Compose is detected, no `--network` flag is given, and the user enters a network name at the interactive prompt
- **THEN** the generated `devcontainer.json` contains `"--network=<entered-name>"` in `runArgs`

### Scenario: Init with no stack detected
- **WHEN** the project analyzer finds no .NET, Node.js, or Docker Compose markers
- **THEN** the unmodified canonical template files are written to `.devcontainer/`

---

## Requirement: Interactive confirmation before writing files
The `init` command SHALL display a summary of detected project stack additions and prompt the user to confirm before writing any files to disk.

### Scenario: User confirms init
- **WHEN** the summary is displayed and the user selects "Proceed"
- **THEN** files are written and a success message is shown

### Scenario: User cancels init
- **WHEN** the summary is displayed and the user selects "Cancel"
- **THEN** no files are written and the command exits cleanly with a cancellation message

---

## Requirement: Existing devcontainer files prompt before overwrite
When `.devcontainer/devcontainer.json` or `.devcontainer/Dockerfile` already exist, the `init` command SHALL warn the user and require explicit confirmation before overwriting.

### Scenario: Overwrite confirmed
- **WHEN** existing devcontainer files are detected and the user confirms overwrite
- **THEN** files are replaced with the newly generated output

### Scenario: Overwrite declined
- **WHEN** existing devcontainer files are detected and the user declines overwrite
- **THEN** no files are written and the command exits cleanly

---

## Requirement: Non-fatal az CLI warning
The `init` command SHALL check for the presence of `az` in `$PATH` before writing files. If `az` is not found, it SHALL emit a visible warning (non-fatal) explaining that the devcontainer's `initializeCommand` requires the Azure CLI to pull the base image.

### Scenario: az CLI present
- **WHEN** `az` is found in `$PATH`
- **THEN** no warning is emitted and init proceeds normally

### Scenario: az CLI absent
- **WHEN** `az` is not found in `$PATH`
- **THEN** a warning is displayed before the confirmation prompt; init still proceeds if the user confirms

---

## Requirement: Claude settings file stamped during init
The `init` command SHALL call `buildClaudeSettings()` and write `.claude/settings.json` to the project root as part of its write phase, immediately after the devcontainer files are written.

### Scenario: Settings file written on successful init
- **WHEN** the user confirms the init prompt and `.claude/settings.json` does not exist
- **THEN** `.claude/settings.json` is created at the project root with the fixed permission baseline

### Scenario: Settings file skipped when it already exists
- **WHEN** the user confirms the init prompt and `.claude/settings.json` already exists
- **THEN** the file is not modified and init completes normally without error or prompt

### Scenario: Settings file not written on user cancellation
- **WHEN** the user cancels the init prompt
- **THEN** `.claude/settings.json` is not written (consistent with all other files)

---

## Requirement: Success output names created files
After writing files, the `init` command SHALL display a success message that lists each file created or modified and their paths relative to the project root. When `.claude/settings.json` was written, it SHALL appear in this list.

### Scenario: Files written successfully
- **WHEN** all files have been written without error
- **THEN** a success banner lists each file path (e.g., `.devcontainer/devcontainer.json`, `.devcontainer/Dockerfile`, `.claude/settings.json`)

### Scenario: Settings file skipped — not listed in banner
- **WHEN** `.claude/settings.json` already existed and was skipped
- **THEN** the success banner does not list `.claude/settings.json`
