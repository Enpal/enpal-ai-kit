# Domain: Patcher

> Pure string-transformation functions that apply stack-specific patches to Dockerfile and devcontainer.json content — no file I/O, no prompts, no side effects.

---

## Domain Model

### Entities & Types

| Name | Kind | Description |
|------|------|-------------|
| `DockerfilePatchOpts` | implicit type | `{ dotnet: string \| null; node: string \| null }` — controls which install blocks are appended |
| `DevcontainerPatchOpts` | implicit type | `{ compose: boolean; networkName?: string }` — controls network injection; `networkName` defaults to `"enpaldev-shared"` |
| `DOTNET_MARKER` | module-private constant | `"# [enpaldev] .NET SDK"` — idempotency sentinel in Dockerfile |
| `NODE_MARKER` | module-private constant | `"# [enpaldev] Node.js"` — idempotency sentinel in Dockerfile |

### Invariants

- Both patchers are **pure functions**: same input always produces same output; no file reads, no writes, no prompts.
- Both patchers are **idempotent**: calling them a second time on already-patched content is a no-op.
- `patchDockerfile` never modifies the `FROM` line or anything above the patch zone — it only appends.
- `patchDevcontainer` never injects `--network=host`; named network only.
- `patchDevcontainer` never adds a second `--network=` entry if one already exists in `runArgs`.
- `patchDevcontainer` preserves all pre-existing `runArgs` entries.
- `patchDevcontainer` initializes `runArgs` to `[]` if the key is absent in the input JSON.

---

## Public Interface

### Functions / Commands

| Name | Signature | Description |
|------|-----------|-------------|
| `patchDockerfile` | `(content: string, opts: { dotnet: string \| null; node: string \| null }) => string` | Appends versioned `.NET SDK` and/or `Node.js` install blocks. Exported from `patcher/dockerfile.ts`. |
| `patchDevcontainer` | `(content: string, opts: { compose: boolean; networkName?: string }) => string` | JSON-merges `--network=<name>` into `runArgs` when `compose: true`. Exported from `patcher/devcontainer.ts`. |

### Internal helpers (not exported)

| Name | Signature | Description |
|------|-----------|-------------|
| `dotnetBlock` | `(version: string) => string` | Builds the `apt-get install dotnet-sdk-<N>` block. Falls back to `dotnet-sdk-8.0` for `"unknown"`. |
| `nodeBlock` | `(version: string) => string` | Builds the `nodesource setup_<N>.x` block. Falls back to major `20` for `"unknown"`. |
| `extractNodeMajor` | `(version: string) => string` | Extracts the leading integer from any version string (`"20"`, `">=20"`, `"^20.0.0"`, `"lts/iron"`). Falls back to `"20"`. |

---

## Key Behaviors

1. **Dockerfile: no-op when nothing detected**: If both `dotnet` and `node` are `null`, the content is returned unchanged.

2. **Dockerfile: append .NET block**: When `dotnet` is non-null, a `# [enpaldev] .NET SDK` block is appended. The apt package is `dotnet-sdk-<version>` (e.g., `dotnet-sdk-8.0`). If version is `"unknown"`, falls back to `dotnet-sdk-8.0`. Block structure: `USER root` → `RUN apt-get install` → `USER vscode`.

3. **Dockerfile: append Node.js block**: When `node` is non-null, a `# [enpaldev] Node.js` block is appended. The nodesource setup script is parameterized by major version (`setup_20.x`). If version is `"unknown"` or unparseable, falls back to `20`. Block structure: `USER root` → `RUN curl nodesource | bash && apt-get install nodejs` → `USER vscode`.

4. **Dockerfile: version extraction**: `extractNodeMajor` uses a `/(\d+)/` regex — strips semver prefixes (`>=`, `^`, `~`), ignores `.minor.patch`, handles alias strings like `"lts/iron"` by extracting the first digit sequence if any (fallback `"20"` if none).

5. **Dockerfile: idempotency via marker**: Before appending, checks `content.includes(MARKER)`. If the marker is already present, the block is skipped entirely.

6. **Devcontainer: no-op when compose false**: If `compose: false`, the content string is returned as-is without parsing.

7. **Devcontainer: network injection**: When `compose: true`, parses JSON, checks `runArgs` for any entry starting with `"--network="`. If none found, pushes `"--network=<networkName>"`. Serializes back with `JSON.stringify(config, null, 2) + "\n"`.

8. **Devcontainer: idempotency guard**: Uses `runArgs.some(a => a.startsWith("--network="))` — guards against both re-runs of the patcher and pre-existing `--network=` flags from other sources.

9. **Devcontainer: missing runArgs**: If the input JSON has no `runArgs` key, the patcher initializes it as an empty array before pushing the network flag.

---

## Key Components

| File | Responsibility |
|------|----------------|
| `packages/cli/src/patcher/dockerfile.ts` | Exports `patchDockerfile`. Contains `dotnetBlock`, `nodeBlock`, `extractNodeMajor` helpers and `DOTNET_MARKER`/`NODE_MARKER` constants. |
| `packages/cli/src/patcher/devcontainer.ts` | Exports `patchDevcontainer`. JSON parse/mutate/serialize with idempotency guard. |
| `packages/cli/src/patcher/dockerfile.test.ts` | 9 test cases covering: no-op, .NET block, Node.js block, version extraction, fallback versions, both-stacks, idempotency. |
| `packages/cli/src/patcher/devcontainer.test.ts` | 8 test cases covering: no-op, default/custom network, host exclusion, runArgs preservation, custom networkName, idempotency, pre-existing flag, missing runArgs. |

### Dependency Graph

```
patcher/dockerfile.ts       — no imports (pure string ops)
patcher/devcontainer.ts     — no imports (JSON parse only)

consumers:
  commands/init.ts
    ├── patchDockerfile(rawDockerfile, { dotnet, node })
    └── patchDevcontainer(rawDevcontainer, { compose, networkName: "enpaldev-shared" })
```

---

## Features & Acceptance Criteria

### Feature: Dockerfile — no-op for undetected stack

- **AC1**: `patchDockerfile(content, { dotnet: null, node: null })` returns the input unchanged.

### Feature: Dockerfile — .NET SDK block injection

- **AC1**: When `dotnet` is a version string (e.g., `"8.0"`), the output contains `# [enpaldev] .NET SDK`.
- **AC2**: The output contains `USER root` and `USER vscode` flanking the install command.
- **AC3**: The apt package is `dotnet-sdk-8.0` for version `"8.0"`.
- **AC4**: When `dotnet` is `"unknown"`, the fallback package `dotnet-sdk-8.0` is used.

### Feature: Dockerfile — Node.js block injection

- **AC1**: When `node` is a version string (e.g., `"20"`), the output contains `# [enpaldev] Node.js`.
- **AC2**: The nodesource script URL contains `setup_20.x` for version `"20"`.
- **AC3**: When `node` is `"unknown"`, the fallback `setup_20.x` is used.
- **AC4**: Semver ranges like `">=20"` and `"^20.0.0"` are parsed to major `20`.

### Feature: Dockerfile — both stacks together

- **AC1**: When both `dotnet` and `node` are non-null, both `# [enpaldev] .NET SDK` and `# [enpaldev] Node.js` blocks are present in the output.

### Feature: Dockerfile — idempotency

- **AC1**: Calling `patchDockerfile` twice with the same opts produces exactly one occurrence of each marker — no duplicate blocks.

### Feature: Devcontainer — no-op when compose false

- **AC1**: `patchDevcontainer(content, { compose: false })` returns the input unchanged.

### Feature: Devcontainer — named network injection

- **AC1**: `patchDevcontainer(content, { compose: true })` adds `"--network=enpaldev-shared"` to `runArgs`.
- **AC2**: `"--network=host"` is never added.
- **AC3**: Pre-existing `runArgs` entries (e.g., `"--cap-add=NET_ADMIN"`) are preserved.
- **AC4**: When `networkName: "my-net"` is provided, `"--network=my-net"` is injected instead of the default.

### Feature: Devcontainer — idempotency and pre-existing flag

- **AC1**: Calling `patchDevcontainer` twice with `{ compose: true }` produces exactly one `--network=` entry.
- **AC2**: If the input already contains `"--network=custom-net"` in `runArgs`, no additional `--network=` is injected and `"--network=custom-net"` is preserved.

### Feature: Devcontainer — missing runArgs initialization

- **AC1**: If the input JSON has no `runArgs` key, the output JSON contains `runArgs: ["--network=enpaldev-shared"]`.

---

## Open Questions

<!-- Gaps, ambiguities, or things worth revisiting -->

- **Dockerfile version range for .NET**: `dotnetBlock` uses the version string directly as the apt package suffix (e.g., `dotnet-sdk-8.0`). If a version like `"9"` (no minor) or a full semver `"8.0.1"` is passed, the package name may be invalid. Should `dotnetBlock` extract the major.minor similarly to `extractNodeMajor`?
- **Output formatting of devcontainer.json**: `patchDevcontainer` always outputs `JSON.stringify(config, null, 2) + "\n"` — this reformats the entire file even if compose is false (currently compose-false returns early, so this only applies on the patched path). If the user had non-standard formatting in their template, it will be normalized.
- **Multiple network names**: The idempotency guard (`startsWith("--network=")`) means a caller cannot switch network names by re-running — the existing name is preserved. Is this the desired behavior for a `--force` re-init scenario?
- **No barrel export**: There is no `patcher/index.ts` — callers import directly from `patcher/dockerfile.js` and `patcher/devcontainer.js`. If a third patcher is added, a barrel may become worthwhile.
