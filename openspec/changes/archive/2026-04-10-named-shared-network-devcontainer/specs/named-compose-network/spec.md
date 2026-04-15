## ADDED Requirements

### Requirement: Patcher injects named network instead of host network
When `compose` is `true`, `patchDevcontainer` SHALL inject `--network=<networkName>` into `runArgs`, where `networkName` defaults to `enpaldev-shared` if not supplied. It SHALL NOT inject `--network=host`.

#### Scenario: Compose true with default network name
- **WHEN** `patchDevcontainer` is called with `{ compose: true }` and no `networkName`
- **THEN** the returned JSON includes `"--network=enpaldev-shared"` in `runArgs`
- **THEN** `--network=host` is NOT present in `runArgs`

#### Scenario: Compose true with custom network name
- **WHEN** `patchDevcontainer` is called with `{ compose: true, networkName: "my-net" }`
- **THEN** the returned JSON includes `"--network=my-net"` in `runArgs`

#### Scenario: Compose false — no network injection
- **WHEN** `patchDevcontainer` is called with `{ compose: false }`
- **THEN** the content is returned unchanged (no `--network=` entry in `runArgs`)

### Requirement: Patcher is idempotent for named network injection
Calling `patchDevcontainer` a second time on already-patched output SHALL produce the same result.

#### Scenario: Re-patch already-patched output
- **WHEN** the output of `patchDevcontainer` with `{ compose: true }` is passed back into `patchDevcontainer` with the same options
- **THEN** the `runArgs` array still contains exactly one `--network=` entry

#### Scenario: Existing --network= flag is preserved
- **WHEN** the input `devcontainer.json` already has `--network=custom-net` in `runArgs`
- **THEN** no additional `--network=` entry is added
