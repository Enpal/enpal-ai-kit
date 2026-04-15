## MODIFIED Requirements

### Requirement: Init completes with detected stack patches applied
The `enpaldev init` command SHALL pass `networkName: "enpaldev-shared"` when calling `patchDevcontainer` with `compose: true`, so that the generated `devcontainer.json` connects to the named shared network rather than the host network.

#### Scenario: Init with no stack detected
- **WHEN** the project analyzer finds no .NET, Node.js, or Docker Compose markers
- **THEN** the unmodified canonical template files are written to `.devcontainer/`

#### Scenario: Init completes with detected stack patches applied
- **WHEN** the project analyzer detects .NET, Node.js, or Docker Compose
- **THEN** the relevant Dockerfile install blocks and devcontainer.json patches are appended/merged before files are written
- **THEN** if Docker Compose was detected, the generated `devcontainer.json` contains `--network=enpaldev-shared` in `runArgs` and does NOT contain `--network=host`
