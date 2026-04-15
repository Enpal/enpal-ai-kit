## ADDED Requirements

### Requirement: Init command stamps devcontainer files
The `enpal-ai-kit init` command SHALL stamp `.devcontainer/Dockerfile`, `.devcontainer/devcontainer.json`, and `.devcontainer/.zshrc` into the current working directory, patching the Dockerfile and devcontainer.json based on project analyzer results.

#### Scenario: Init in a clean project directory
- **WHEN** the user runs `npx enpal-ai-kit init` in a directory with no `.devcontainer/` folder
- **THEN** `.devcontainer/Dockerfile`, `.devcontainer/devcontainer.json`, and `.devcontainer/.zshrc` are created from the bundled templates

#### Scenario: Init completes with detected stack patches applied
- **WHEN** the project analyzer detects .NET or Docker Compose
- **THEN** the relevant Dockerfile install blocks and devcontainer.json patches are appended/merged before files are written

#### Scenario: Init with no stack detected
- **WHEN** the project analyzer finds no .NET or Docker Compose markers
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
When `.devcontainer/Dockerfile` or `.devcontainer/devcontainer.json` already exist, the `init` command SHALL warn the user and require explicit confirmation before overwriting.

#### Scenario: Overwrite confirmed
- **WHEN** existing devcontainer files are detected and the user confirms overwrite
- **THEN** files are replaced with the newly generated output

#### Scenario: Overwrite declined
- **WHEN** existing devcontainer files are detected and the user declines overwrite
- **THEN** no files are written and the command exits cleanly

---

### Requirement: No az CLI check
The `init` command SHALL NOT check for the `az` CLI in `$PATH` and SHALL NOT emit any warning about Azure CLI. The base image requires no Azure auth.

#### Scenario: Init runs without az check
- **WHEN** the user runs `npx enpal-ai-kit init`
- **THEN** no az CLI check is performed and no az-related warning is displayed

---

### Requirement: No enpalspec next-steps hint
The `init` command SHALL NOT display a "Next steps: run `enpalspec init`" hint after writing files. `enpalspec` is pre-installed in the container and the hint is redundant.

#### Scenario: Init completes without enpalspec hint
- **WHEN** all devcontainer files are written successfully
- **THEN** no enpalspec next-steps note is displayed in the output

---

### Requirement: Success output names created files
After writing files, the `init` command SHALL display a success banner listing each file created or modified with paths relative to the project root.

#### Scenario: Files written successfully
- **WHEN** all files have been written without error
- **THEN** a success banner lists each file path (`.devcontainer/Dockerfile`, `.devcontainer/devcontainer.json`, `.devcontainer/.zshrc`)
