## MODIFIED Requirements

### Requirement: Init completes with detected stack patches applied
The `enpaldev init` command SHALL apply stack-specific patches to the generated `devcontainer.json` and `Dockerfile` based on project analyzer results. Network configuration is governed separately by the `--network` flag or interactive prompt — Compose detection alone does not inject a network entry.

#### Scenario: Init completes with detected stack patches applied
- **WHEN** the project analyzer detects .NET, Node.js, or Docker Compose
- **THEN** the relevant Dockerfile install blocks and devcontainer.json patches are appended/merged before files are written

#### Scenario: Compose detection does not inject network by default
- **WHEN** Docker Compose is detected and no `--network` flag is given and the user leaves the network prompt blank
- **THEN** the generated `devcontainer.json` has no `--network=` entry in `runArgs`

#### Scenario: Network injected when user provides name at Compose prompt
- **WHEN** Docker Compose is detected, no `--network` flag is given, and the user enters a network name at the interactive prompt
- **THEN** the generated `devcontainer.json` contains `"--network=<entered-name>"` in `runArgs`

#### Scenario: Init with no stack detected
- **WHEN** the project analyzer finds no .NET, Node.js, or Docker Compose markers
- **THEN** the unmodified canonical template files are written to `.devcontainer/`
