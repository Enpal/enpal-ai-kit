## ADDED Requirements

### Requirement: Detect .NET project and version
The project analyzer SHALL detect the presence of a .NET project by scanning the current working directory (non-recursively at the top level) for files matching `*.csproj` or `*.sln`. When a `.csproj` is found, the analyzer SHALL parse the `<TargetFramework>` (or first entry of `<TargetFrameworks>`) element to extract the version string (e.g., `net8.0` → `"8.0"`). The result SHALL be a version string if detected, or `null` if not detected. If the project is detected but no version element is present, the analyzer SHALL return `"unknown"`.

#### Scenario: .csproj found with TargetFramework
- **WHEN** a `.csproj` exists containing `<TargetFramework>net8.0</TargetFramework>`
- **THEN** the analyzer returns `dotnet: "8.0"`

#### Scenario: .csproj found without TargetFramework
- **WHEN** a `.csproj` exists but contains no `<TargetFramework>` or `<TargetFrameworks>` element
- **THEN** the analyzer returns `dotnet: "unknown"`

#### Scenario: .sln found (no .csproj at root)
- **WHEN** a `.sln` file exists in the current working directory but no `.csproj` is present
- **THEN** the analyzer returns `dotnet: "unknown"`

#### Scenario: No .NET markers found
- **WHEN** no `.csproj` or `.sln` files exist in the current working directory
- **THEN** the analyzer returns `dotnet: null`

---

### Requirement: Detect Node.js project and version
The project analyzer SHALL detect the presence of a Node.js project by checking for a `package.json` file in the current working directory. When found, the analyzer SHALL attempt to resolve the target Node.js version by checking in order: (1) `engines.node` field in `package.json`, (2) `.nvmrc` file in the current working directory, (3) `.node-version` file in the current working directory. The result SHALL be a version string if detected, or `null` if not detected. If `package.json` is present but no version can be resolved from any source, the analyzer SHALL return `"unknown"`.

#### Scenario: package.json with engines.node field
- **WHEN** `package.json` exists and contains `"engines": { "node": ">=20" }`
- **THEN** the analyzer returns `node: ">=20"`

#### Scenario: package.json present, version resolved from .nvmrc
- **WHEN** `package.json` exists, no `engines.node` is set, and `.nvmrc` contains `20.11.0`
- **THEN** the analyzer returns `node: "20.11.0"`

#### Scenario: package.json present, no version source found
- **WHEN** `package.json` exists but no `engines.node`, `.nvmrc`, or `.node-version` is present
- **THEN** the analyzer returns `node: "unknown"`

#### Scenario: No package.json found
- **WHEN** `package.json` does not exist in the current working directory
- **THEN** the analyzer returns `node: null`

---

### Requirement: Detect Docker Compose
The project analyzer SHALL detect Docker Compose by checking for `docker-compose.yml`, `docker-compose.yaml`, `compose.yml`, or `compose.yaml` in the current working directory.

#### Scenario: docker-compose.yml found
- **WHEN** `docker-compose.yml` exists in the current working directory
- **THEN** the analyzer returns `compose: true`

#### Scenario: compose.yaml found
- **WHEN** `compose.yaml` exists in the current working directory
- **THEN** the analyzer returns `compose: true`

#### Scenario: No Compose file found
- **WHEN** none of the recognized Compose filenames exist in the current working directory
- **THEN** the analyzer returns `compose: false`

---

### Requirement: Analysis result drives patching decisions
The output of the project analyzer SHALL be a structured result object `{ dotnet: string | null, node: string | null, compose: boolean }` that `init` uses to determine which Dockerfile blocks and devcontainer.json patches to apply. A non-null value for `dotnet` or `node` indicates presence; the version string (or `"unknown"`) is passed to the patcher to select the appropriate SDK install block.

#### Scenario: Combined stack detected with versions
- **WHEN** the analyzer returns `{ dotnet: "8.0", node: null, compose: true }`
- **THEN** the .NET 8.0 Dockerfile block is appended and the Compose network patch is applied to devcontainer.json; the Node.js block is not added

#### Scenario: Stack detected with unknown version
- **WHEN** the analyzer returns `{ dotnet: "unknown", node: null, compose: false }`
- **THEN** a generic (latest-stable) .NET Dockerfile block is appended; no Compose patch is applied

#### Scenario: No stack detected
- **WHEN** the analyzer returns `{ dotnet: null, node: null, compose: false }`
- **THEN** no Dockerfile blocks are appended and no devcontainer.json patches are applied beyond the base template
