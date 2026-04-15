## ADDED Requirements

### Requirement: Init command bootstraps devcontainer files
The `enpaldev init` command SHALL stamp a canonical `devcontainer.json` and `Dockerfile` into the `.devcontainer/` directory of the current working directory, patching both files based on results from the project analyzer.

#### Scenario: Init in a clean project directory
- **WHEN** user runs `npx enpaldev init` in a directory with no `.devcontainer/` folder
- **THEN** `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile` are created from the bundled templates

#### Scenario: Init completes with detected stack patches applied
- **WHEN** the project analyzer detects .NET, Node.js, or Docker Compose
- **THEN** the relevant Dockerfile install blocks and devcontainer.json patches are appended/merged before files are written

#### Scenario: Init with no stack detected
- **WHEN** the project analyzer finds no .NET, Node.js, or Docker Compose markers
- **THEN** the unmodified canonical template files are written to `.devcontainer/`

---

### Requirement: Interactive confirmation before writing files
The `init` command SHALL display a summary of detected project stack additions and prompt the user to confirm before writing any files to disk.

#### Scenario: User confirms init
- **WHEN** the summary is displayed and the user selects "Proceed"
- **THEN** files are written and a success message is shown

#### Scenario: User cancels init
- **WHEN** the summary is displayed and the user selects "Cancel"
- **THEN** no files are written and the command exits cleanly with a cancellation message

---

### Requirement: Existing devcontainer files prompt before overwrite
When `.devcontainer/devcontainer.json` or `.devcontainer/Dockerfile` already exist, the `init` command SHALL warn the user and require explicit confirmation before overwriting.

#### Scenario: Overwrite confirmed
- **WHEN** existing devcontainer files are detected and the user confirms overwrite
- **THEN** files are replaced with the newly generated output

#### Scenario: Overwrite declined
- **WHEN** existing devcontainer files are detected and the user declines overwrite
- **THEN** no files are written and the command exits cleanly

---

### Requirement: Non-fatal az CLI warning
The `init` command SHALL check for the presence of `az` in `$PATH` before writing files. If `az` is not found, it SHALL emit a visible warning (non-fatal) explaining that the devcontainer's `initializeCommand` requires the Azure CLI to pull the base image.

#### Scenario: az CLI present
- **WHEN** `az` is found in `$PATH`
- **THEN** no warning is emitted and init proceeds normally

#### Scenario: az CLI absent
- **WHEN** `az` is not found in `$PATH`
- **THEN** a warning is displayed before the confirmation prompt; init still proceeds if the user confirms

---

### Requirement: Success output names created files
After writing files, the `init` command SHALL display a success message that lists each file created or modified and their paths relative to the project root.

#### Scenario: Files written successfully
- **WHEN** all files have been written without error
- **THEN** a success banner lists each file path (e.g., `.devcontainer/devcontainer.json`, `.devcontainer/Dockerfile`)
