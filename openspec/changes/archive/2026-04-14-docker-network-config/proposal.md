## Why

The generated `devcontainer.json` currently hard-codes a `--network=enpaldev-shared` entry whenever Docker Compose is detected — a network that may not exist on the developer's machine, causing container creation to fail. Network configuration should be opt-in: the safe default is no network entry, with an explicit CLI flag to enable it when needed.

## What Changes

- Remove the default `--network=enpaldev-shared` injection from `patchDevcontainer`; network is injected only when `networkName` is explicitly provided
- Add `--network <name>` flag (alias `-n`) to the `enpaldev init` command
- Decouple network injection from compose detection: `compose` no longer gates network injection; `networkName` being defined is the sole gate
- Show `• Docker network: <name>` in the detected-stack note when `--network` is provided; omit the entry entirely when not provided
- Drop "network patch" suffix from the compose detection message
- **BREAKING**: rewrite `devcontainer.test.ts` — tests asserting `--network=enpaldev-shared` on `compose=true` are inverted to assert no network entry by default

## Capabilities

### New Capabilities

- `configurable-network`: Optional `--network <name>` CLI flag that, when provided, injects `--network=<name>` into `devcontainer.json` runArgs and shows the network in the detected-stack note

### Modified Capabilities

- `named-compose-network`: Requirement changes — network injection is no longer tied to compose detection; default behaviour becomes no network entry; explicit `networkName` is the sole injection gate

## Impact

- `src/commands/init.ts` — add `--network` / `-n` flag; pass `networkName` to patcher; update stack note rendering
- `src/patcher/devcontainer.ts` — remove compose-gated network default; gate injection on `networkName !== undefined`
- `src/patcher/devcontainer.test.ts` — rewrite to assert new default (no network) and explicit-flag behaviour
- `openspec/specs/named-compose-network/spec.md` — update to reflect new requirements
