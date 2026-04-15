## MODIFIED Requirements

### Requirement: Patcher injects network only when networkName is explicitly provided
`patchDevcontainer` SHALL inject `--network=<networkName>` into `runArgs` if and only if `opts.networkName` is defined (not `undefined`). It SHALL NOT use `compose` as a gate for network injection. It SHALL NOT have a default fallback value for `networkName`.

#### Scenario: networkName provided — network injected
- **WHEN** `patchDevcontainer` is called with `{ networkName: "my-net" }`
- **THEN** the returned JSON includes `"--network=my-net"` in `runArgs`

#### Scenario: networkName provided with compose true — network injected
- **WHEN** `patchDevcontainer` is called with `{ compose: true, networkName: "my-net" }`
- **THEN** the returned JSON includes `"--network=my-net"` in `runArgs`

#### Scenario: networkName omitted, compose true — no network injected
- **WHEN** `patchDevcontainer` is called with `{ compose: true }` and no `networkName`
- **THEN** the returned content is unchanged (no `--network=` entry in `runArgs`)

#### Scenario: networkName omitted, compose false — no network injected
- **WHEN** `patchDevcontainer` is called with `{ compose: false }` and no `networkName`
- **THEN** the returned content is unchanged (no `--network=` entry in `runArgs`)

## MODIFIED Requirements

### Requirement: Patcher is idempotent for named network injection
Calling `patchDevcontainer` a second time on already-patched output SHALL produce the same result.

#### Scenario: Re-patch already-patched output
- **WHEN** the output of `patchDevcontainer` with `{ networkName: "my-net" }` is passed back into `patchDevcontainer` with the same options
- **THEN** the `runArgs` array still contains exactly one `--network=` entry

#### Scenario: Existing --network= flag is preserved
- **WHEN** the input `devcontainer.json` already has `--network=custom-net` in `runArgs`
- **THEN** no additional `--network=` entry is added
