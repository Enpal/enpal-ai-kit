## Context

`enpaldev init` currently calls `patchDevcontainer` with a hard-coded `networkName: "enpaldev-shared"` whenever Docker Compose is detected. The patcher's fallback also defaults to `"enpaldev-shared"` when no name is given. This means every compose project gets a `--network=` entry, whether or not the referenced Docker network exists on the host — causing container creation failures in environments without that network.

The fix has two parts: (1) make `--network` an opt-in CLI flag, and (2) remove the patcher's compose-gated default so injection happens only when a name is explicitly provided.

## Goals / Non-Goals

**Goals:**
- `enpaldev init` produces no `--network=` entry by default
- `enpaldev init --network <name>` (alias `-n`) injects `--network=<name>` into `devcontainer.json`
- Stack note shows `• Docker network: <name>` only when `--network` is supplied
- Compose detection message no longer mentions "network patch"
- Patcher change is backward-compatible: callers that pass `networkName` explicitly continue to work

**Non-Goals:**
- Validating that the named Docker network exists at init time
- Prompting the user to create the network if it is absent
- Adding network configuration to `docker-compose.yml`

## Decisions

### 1. Gate injection solely on `networkName` being defined (not on `compose`)

Current: `patchDevcontainer` injects the network only when `opts.compose === true`.
New: injection happens when `opts.networkName !== undefined`, regardless of compose.

**Rationale**: compose detection was used as a proxy for "this project needs a shared network". That proxy is wrong — compose alone doesn't imply the network exists. Making the CLI flag the sole gate is explicit and unsurprising.

**Alternative considered**: keep compose as a secondary gate ("if compose AND networkName"). Rejected — it adds a hidden rule the user cannot see; the flag should be self-sufficient.

### 2. Remove the `networkName ?? "enpaldev-shared"` fallback in the patcher

Current: `const networkName = opts.networkName ?? "enpaldev-shared"` inside `patchDevcontainer`.
New: no fallback — return content unchanged when `opts.networkName` is `undefined`.

**Rationale**: a fallback that fires silently is how the current bug persists. Once injection is gated on `networkName !== undefined`, the fallback becomes unreachable anyway; removing it makes the intent explicit.

### 3. CLI flag: `--network <name>` (alias `-n`), optional string

Defined in `initCommand` args via citty's `defineCommand`. Passed directly to `patchDevcontainer`; if not provided it is `undefined`, and no network entry is written.

**Alternative considered**: interactive prompt asking for a network name. Rejected — most projects don't need a network at all; a prompt would be noise.

### 4. Stack note: show network entry conditionally

When `--network` is supplied, append `• Docker network: <name>` to `detectedParts`. When not supplied, omit. Drop "network patch" from the compose note — it described behaviour that no longer exists.

## Risks / Trade-offs

- **Existing users relying on auto-injection**: anyone who ran `enpaldev init` and expected `--network=enpaldev-shared` to be written automatically will need to pass `--network enpaldev-shared` explicitly going forward. This is intentional but is a breaking change for those workflows. → Mitigation: document in CHANGELOG / release notes.
- **Patcher API change**: callers outside `init.ts` that call `patchDevcontainer({ compose: true })` without `networkName` will silently stop getting a network entry. → Mitigation: the test rewrite makes this explicit; no other callers exist in this repo.

## Open Questions

None — all design decisions resolved in exploration.
