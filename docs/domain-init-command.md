# Domain: Init Command

> Orchestrates the full `enpaldev init` flow: stack analysis, user confirmation, template stamping, patch application, and file writing.

---

## Domain Model

### Entities & Types

| Name | Kind | Description |
|------|------|-------------|
| `AnalysisResult` | interface | Output of all analyzers: `{ dotnet: string \| null, node: string \| null, compose: boolean }` |
| `initCommand` | citty command | The exported citty command definition registered as `enpaldev init` |
| `DevcontainerPatchOpts` | implicit | `{ compose: boolean; networkName?: string }` — passed to `patchDevcontainer` |
| `DockerfilePatchOpts` | implicit | `{ dotnet: string \| null; node: string \| null }` — passed to `patchDockerfile` |

### Invariants

- No files are written unless the user confirms all prompts.
- Existing `.devcontainer/` files are never silently overwritten — an explicit overwrite prompt is always shown first.
- The `FROM` line in the canonical `Dockerfile` template is never modified — all additions are appended below the `# ---- [enpaldev] patch zone ----` boundary.
- The `az` check is always non-fatal — a missing `az` CLI emits a warning but does not abort the flow.
- Templates are loaded from `__dirname` (the CJS `dist/` root), never from the network.

---

## Public Interface

### Functions / Commands

| Name | Signature | Description |
|------|-----------|-------------|
| `initCommand` | `defineCommand({ meta, run() })` | citty subcommand, registered as `init` in `src/index.ts`. Runs the full init flow. |
| `isAzPresent` | `() => boolean` (module-private) | Probes `which az` via `execSync`; returns `false` on error. |
| `templatesDir` | `() => string` (module-private) | Returns `__dirname` — where tsup publishes bundled templates at build time. |

### CLI Surface

```
enpaldev init
```

- **No flags or arguments** — fully interactive.
- Reads CWD via `process.cwd()`.
- Exits `0` on success or clean cancellation; does not explicitly handle non-zero exits for unexpected errors.

---

## Key Behaviors

1. **az CLI check (non-fatal)**: On startup, `isAzPresent()` runs `which az`. If absent, `log.warn(...)` emits a visible warning explaining that `initializeCommand` in the template requires `az acr login` to pull the base image. Init continues regardless.

2. **Stack analysis**: Calls `analyzeProject(cwd)` (parallel, pure FS reads). Returns `{ dotnet, node, compose }`. Displays detected stack via `@clack/prompts` `note()`. If nothing detected, shows "Base template will be written unchanged."

3. **Overwrite guard**: Checks for existing `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile`. If either exists, prompts: "Existing file(s) found: … Overwrite?". Declining calls `cancel()` + `process.exit(0)`.

4. **Proceed confirmation**: Prompts "Write .devcontainer/ with patches shown above?" (or "Write base template?" if no stack detected). Declining calls `cancel()` + `process.exit(0)`.

5. **Template reading**: Reads `devcontainer.json` and `Dockerfile` from `templatesDir()` (`__dirname` in CJS = `dist/` root).

6. **Patch application**:
   - Calls `patchDockerfile(rawDockerfile, { dotnet, node })` — appends `.NET SDK` and/or `Node.js` install blocks if detected.
   - Calls `patchDevcontainer(rawDevcontainer, { compose, networkName: "enpaldev-shared" })` — injects `--network=enpaldev-shared` into `runArgs` if compose detected.

7. **File write**: `mkdirSync(devcontainerDir, { recursive: true })` then writes both files with `writeFileSync`. No partial-write recovery.

8. **Success banner**: `outro(...)` lists both written file paths.

---

## Key Components

| File | Responsibility |
|------|----------------|
| `packages/cli/src/commands/init.ts` | Full init flow — all I/O, prompts, file reads/writes. Calls analyzers and patchers; owns the orchestration logic. |
| `packages/cli/src/index.ts` | citty root entry point; registers `initCommand` as the `init` subcommand. |
| `packages/cli/src/analyzers/index.ts` | Aggregates `analyzeDotnet`, `analyzeNode`, `analyzeCompose` into `analyzeProject(cwd): AnalysisResult`. |
| `packages/cli/src/patcher/dockerfile.ts` | Pure function: appends versioned `.NET SDK` and `Node.js` install blocks. Idempotent via marker comments. |
| `packages/cli/src/patcher/devcontainer.ts` | Pure function: JSON-merges `--network=<name>` into `runArgs`. Idempotent via `startsWith("--network=")` guard. |
| `packages/cli/templates/Dockerfile` | Canonical base template — `FROM` canonical ACR image + patch zone comment. Never modified by the CLI directly. |
| `packages/cli/templates/devcontainer.json` | Canonical base template — VS Code extensions, mounts, `initializeCommand: "az acr login ..."`. |
| `packages/cli/src/commands/init.test.ts` | Regression guard: asserts templates land at `dist/` root, JSON is valid, Dockerfile references canonical base image. |

### Dependency Graph

```
init.ts
  ├── analyzers/index.ts  (reads)
  ├── patcher/dockerfile.ts  (transforms)
  ├── patcher/devcontainer.ts  (transforms)
  ├── templates/Dockerfile  (reads at runtime via __dirname)
  └── templates/devcontainer.json  (reads at runtime via __dirname)

index.ts
  └── commands/init.ts  (registers)
```

---

## Features & Acceptance Criteria

### Feature: Bootstrap devcontainer in a clean project

- **AC1**: Running `enpaldev init` in a directory with no `.devcontainer/` folder creates `.devcontainer/devcontainer.json` and `.devcontainer/Dockerfile`.
- **AC2**: Both files are derived from the bundled canonical templates.
- **AC3**: The `FROM` line in the generated Dockerfile references `enpalcoresrvsglobsccr.azurecr.io/core-plat/claude-dev-container:latest`.
- **AC4**: The generated `devcontainer.json` is valid JSON with `build.dockerfile: "Dockerfile"` and `initializeCommand` containing `"az acr login"`.

### Feature: Stack-specific patching

- **AC1**: If `.NET` is detected, a `# [enpaldev] .NET SDK` apt-get install block is appended to the Dockerfile.
- **AC2**: If `Node.js` is detected, a `# [enpaldev] Node.js` nodesource setup block is appended to the Dockerfile.
- **AC3**: If Docker Compose is detected, `--network=enpaldev-shared` is added to `runArgs` in `devcontainer.json`. `--network=host` is NOT used.
- **AC4**: If no stack is detected, the unmodified canonical templates are written.

### Feature: Interactive confirmation before writing

- **AC1**: The detected stack summary is displayed before any confirmation prompt.
- **AC2**: The user is asked to confirm before files are written.
- **AC3**: If the user cancels at the confirm prompt, no files are written and the command exits cleanly with a cancellation message.

### Feature: Overwrite protection for existing devcontainer files

- **AC1**: If `.devcontainer/devcontainer.json` or `.devcontainer/Dockerfile` already exist, the user is shown which files exist and asked to confirm overwrite.
- **AC2**: If the user declines overwrite, no files are written and the command exits cleanly.
- **AC3**: If the user confirms overwrite, files are replaced with the newly generated output.

### Feature: Non-fatal az CLI warning

- **AC1**: If `az` is present in `$PATH`, no warning is emitted and init proceeds normally.
- **AC2**: If `az` is absent from `$PATH`, a visible warning is displayed explaining the `az acr login` requirement. Init still proceeds if the user confirms.

### Feature: Success output

- **AC1**: After successfully writing files, a success banner is displayed.
- **AC2**: The banner lists each written file path (`.devcontainer/devcontainer.json`, `.devcontainer/Dockerfile`).

### Feature: Template asset regression guard

- **AC1**: `dist/devcontainer.json` exists at the `dist/` root (not `dist/templates/`).
- **AC2**: `dist/Dockerfile` exists at the `dist/` root.
- **AC3**: `dist/templates/` subdirectory does NOT exist (regression guard).

---

## Open Questions

<!-- Gaps, ambiguities, or things worth revisiting -->

- **Brownfield merge**: When `devcontainer.json` already exists, how should init merge rather than overwrite? (deferred per design.md)
- **Partial write failure**: If writing `devcontainer.json` succeeds but `Dockerfile` fails, the `.devcontainer/` is left in a half-stamped state. No rollback exists today.
- **Custom network name**: The network name `"enpaldev-shared"` is hardcoded in `init.ts:122`. Should the user be able to override it via a flag?
- **npm publish scope**: Scoped (`@enpal/enpaldev`) vs unscoped (`enpaldev`)? (pre-ship decision needed per archived design.md)
