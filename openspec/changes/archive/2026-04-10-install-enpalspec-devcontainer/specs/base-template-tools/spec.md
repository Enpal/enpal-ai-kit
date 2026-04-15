## ADDED Requirements

### Requirement: Base Dockerfile template installs Node.js 22
The base Dockerfile template SHALL include a `USER root` / `RUN` / `USER vscode` block
above the patch zone that installs Node.js 22 via NodeSource.

#### Scenario: Fresh stamp includes Node install block
- **WHEN** `enpaldev init` stamps the Dockerfile template into a project
- **THEN** the resulting Dockerfile contains a RUN step that installs `nodejs` from
  `https://deb.nodesource.com/setup_22.x`

#### Scenario: Node install block appears before the patch zone
- **WHEN** the Dockerfile template is written
- **THEN** the Node 22 install block appears above the `# ---- [enpaldev] patch zone ----`
  boundary so that stack-specific patches run in later layers

### Requirement: Base Dockerfile template installs enpalspec globally
The base Dockerfile template SHALL install `enpalspec` via
`npm install -g https://github.com/Enpal/enpalspec` in the same RUN layer as the
Node.js install.

#### Scenario: Fresh stamp makes enpalspec available
- **WHEN** `enpaldev init` stamps the Dockerfile template into a project
- **THEN** the resulting Dockerfile contains `npm install -g https://github.com/Enpal/enpalspec`
  in the Node install RUN step

#### Scenario: enpalspec install runs as root
- **WHEN** the enpalspec RUN block executes during container build
- **THEN** it runs between `USER root` and `USER vscode` directives so the global
  install has the required permissions and the container user is restored afterwards

#### Scenario: Node-flagged project does not lose enpalspec
- **WHEN** the stack analyzer detects a Node.js project and the patcher appends a
  version-specific Node block in the patch zone
- **THEN** `enpalspec` (installed in the base layer) is still available in the container
  because `npm install -g` persists across layer upgrades of the Node runtime
