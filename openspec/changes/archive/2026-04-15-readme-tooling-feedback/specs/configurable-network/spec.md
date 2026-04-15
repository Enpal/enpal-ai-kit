## MODIFIED Requirements

### Requirement: CLI accepts optional --network flag
`enpaldev init` SHALL accept an optional `--network <name>` flag (alias `-n`) of type string. When provided (via flag or interactive prompt), the value is passed to `patchDevcontainer` as `networkName`. When absent and not entered interactively, `networkName` is `undefined` and no network entry is written.

#### Scenario: --network flag provided
- **WHEN** `enpaldev init --network my-net` is run
- **THEN** the generated `devcontainer.json` contains `"--network=my-net"` in `runArgs`

#### Scenario: --network flag omitted and Compose not detected
- **WHEN** `enpaldev init` is run without `--network` and no `docker-compose.yml` is present
- **THEN** the generated `devcontainer.json` has no `--network=` entry in `runArgs`

#### Scenario: -n alias works identically
- **WHEN** `enpaldev init -n my-net` is run
- **THEN** the generated `devcontainer.json` contains `"--network=my-net"` in `runArgs`

#### Scenario: Interactive prompt shown when Compose detected and flag omitted
- **WHEN** `enpaldev init` is run without `--network` and a `docker-compose.yml` is present
- **THEN** an interactive prompt asks for a Docker network name before any files are written

#### Scenario: User enters a network name at the interactive prompt
- **WHEN** Docker Compose is detected, no `--network` flag is given, and the user types a network name at the prompt
- **THEN** the generated `devcontainer.json` contains `"--network=<entered-name>"` in `runArgs`

#### Scenario: User leaves the interactive prompt blank
- **WHEN** Docker Compose is detected, no `--network` flag is given, and the user leaves the prompt blank
- **THEN** the generated `devcontainer.json` has no `--network=` entry in `runArgs`

#### Scenario: --network flag suppresses interactive prompt
- **WHEN** `enpaldev init --network my-net` is run and a `docker-compose.yml` is present
- **THEN** no interactive network prompt is shown and the flag value is used directly

## MODIFIED Requirements

### Requirement: Detected stack note reflects network flag
When a network name is resolved (via flag or interactive prompt), the "Detected stack" note SHALL include `• Docker network: <name>`. When no network name is provided or entered, no network line SHALL appear in the note. The compose detection line SHALL read `• Docker Compose` without any "network patch" suffix.

#### Scenario: Network flag shown in stack note
- **WHEN** `enpaldev init --network my-net` is run
- **THEN** the "Detected stack" note includes `• Docker network: my-net`

#### Scenario: Network from interactive prompt shown in stack note
- **WHEN** Docker Compose is detected and the user enters a network name at the prompt
- **THEN** the "Detected stack" note includes `• Docker network: <entered-name>`

#### Scenario: Network absent from stack note when not provided
- **WHEN** `enpaldev init` is run without `--network` and no network name is entered
- **THEN** the "Detected stack" note does NOT include any `• Docker network` line

#### Scenario: Compose note has no network-patch suffix
- **WHEN** Docker Compose is detected during `enpaldev init`
- **THEN** the "Detected stack" note includes `• Docker Compose` (no "network patch" suffix)
