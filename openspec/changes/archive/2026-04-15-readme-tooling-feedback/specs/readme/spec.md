## ADDED Requirements

### Requirement: README.md exists at repo root
A `README.md` SHALL exist at the repository root providing an entry point for new users.

#### Scenario: README is present
- **WHEN** a user navigates to the repo root
- **THEN** a `README.md` file is present

### Requirement: README documents installation
The README SHALL document how to run `enpaldev` both via `npx` and as a global install.

#### Scenario: npx usage documented
- **WHEN** a user reads the README install section
- **THEN** they can see `npx enpaldev init` as a usage example

#### Scenario: Global install documented
- **WHEN** a user reads the README install section
- **THEN** they can see `npm install -g enpaldev` as an alternative

### Requirement: README documents the init command and its options
The README SHALL document `enpaldev init` with all supported options, including `--network`.

#### Scenario: --network option is documented
- **WHEN** a user reads the README usage section
- **THEN** they can see `--network <name>` (alias `-n`) described with an explanation of when to use it

#### Scenario: Generated files are described
- **WHEN** a user reads the README
- **THEN** they understand that `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile` are the outputs

### Requirement: README documents stack detection
The README SHALL briefly describe which project stacks are auto-detected and what each detection produces.

#### Scenario: .NET detection documented
- **WHEN** a user reads the README stack detection section
- **THEN** they understand that a `.csproj` or `.sln` file triggers .NET version pinning in the Dockerfile

#### Scenario: Docker Compose detection documented
- **WHEN** a user reads the README stack detection section
- **THEN** they understand that a `docker-compose.yml` triggers a network name prompt
