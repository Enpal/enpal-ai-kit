## Why

Using `--network=host` in devcontainer `runArgs` bypasses Docker's network isolation entirely, exposing the container to all host network interfaces — a security risk in shared or CI environments. A named Docker network provides the same service-to-service connectivity for Compose setups while keeping containers isolated from the host.

## What Changes

- **BREAKING**: `patchDevcontainer` no longer injects `--network=host` into `runArgs` when `compose: true`.
- Instead, it injects `--network=<networkName>` where `networkName` is a caller-supplied (or defaulted) named network.
- The `devcontainer.json` template is updated to include a `runArgs` entry using the named network.
- The `init` command passes the network name when calling `patchDevcontainer` (defaulting to `enpaldev-shared`).
- Tests for `patchDevcontainer` are updated to cover the new behavior and verify the old `--network=host` path is gone.

## Capabilities

### New Capabilities

- `named-compose-network`: Patch `devcontainer.json` to connect the container to a caller-specified named Docker network instead of the host network.

### Modified Capabilities

- `cli-init`: The init flow now supplies a `networkName` option when calling `patchDevcontainer`; behavior change is internal but the generated file changes.

## Impact

- `packages/cli/src/patcher/devcontainer.ts` — core logic change
- `packages/cli/src/patcher/devcontainer.test.ts` — tests updated
- `packages/cli/src/commands/init.ts` — passes `networkName` to patcher
- `packages/cli/templates/devcontainer.json` — base template may need `runArgs` scaffolding reviewed
