## ADDED Requirements

### Requirement: CLI accepts optional --network flag
`enpaldev init` SHALL accept an optional `--network <name>` flag (alias `-n`) of type string. When provided, the value is passed to `patchDevcontainer` as `networkName`. When absent, `networkName` is `undefined` and no network entry is written.

#### Scenario: --network flag provided
- **WHEN** `enpaldev init --network my-net` is run
- **THEN** the generated `devcontainer.json` contains `"--network=my-net"` in `runArgs`

#### Scenario: --network flag omitted
- **WHEN** `enpaldev init` is run without `--network`
- **THEN** the generated `devcontainer.json` has no `--network=` entry in `runArgs`

#### Scenario: -n alias works identically
- **WHEN** `enpaldev init -n my-net` is run
- **THEN** the generated `devcontainer.json` contains `"--network=my-net"` in `runArgs`

### Requirement: Detected stack note reflects network flag
When `--network <name>` is provided, the "Detected stack" note SHALL include `• Docker network: <name>`. When not provided, no network line SHALL appear in the note. The compose detection line SHALL read `• Docker Compose` without any "network patch" suffix.

#### Scenario: Network flag shown in stack note
- **WHEN** `enpaldev init --network my-net` is run
- **THEN** the "Detected stack" note includes `• Docker network: my-net`

#### Scenario: Network absent from stack note when flag omitted
- **WHEN** `enpaldev init` is run without `--network`
- **THEN** the "Detected stack" note does NOT include any `• Docker network` line

#### Scenario: Compose note has no network-patch suffix
- **WHEN** Docker Compose is detected during `enpaldev init`
- **THEN** the "Detected stack" note includes `• Docker Compose` (no "network patch" suffix)
