# Domain: Analyzer

> Pure filesystem-read functions that detect the project's tech stack (`.NET`, `Node.js`, `Docker Compose`) and return structured version information — no side effects, no writes, no prompts.

---

## Domain Model

### Entities & Types

| Name | Kind | Description |
|------|------|-------------|
| `AnalysisResult` | interface | `{ dotnet: string \| null; node: string \| null; compose: boolean }` — the aggregate output of all three analyzers |
| `dotnet` field | `string \| null` | Version string (e.g. `"8.0"`), `"unknown"` if detected but unresolvable, `null` if not detected |
| `node` field | `string \| null` | Version string (e.g. `"20"`, `">=20"`, `"20.11.0"`), `"unknown"` if detected but unresolvable, `null` if not detected |
| `compose` field | `boolean` | `true` if any recognized Compose filename is found, `false` otherwise |
| `COMPOSE_FILES` | module-private constant | `["docker-compose.yml", "docker-compose.yaml", "compose.yml", "compose.yaml"]` — exhaustive list of recognized filenames |

### Invariants

- All analyzer functions are **pure FS-read**: they only read the filesystem, never write, never prompt, never throw to callers (errors are caught and turned into `null` or `"unknown"`).
- All functions take `cwd: string` as their only input — no global state, no `process.cwd()` inside them.
- A `null` return always means "not detected" (no markers found). `"unknown"` means "detected but version unresolvable."
- Detection is **non-recursive** — only the top-level `cwd` directory is scanned. Subdirectories are not searched.
- `analyzeProject` runs all three analyzers synchronously and returns a single `AnalysisResult`. Callers receive a consistent snapshot.

---

## Public Interface

### Functions / Commands

| Name | Signature | Description |
|------|-----------|-------------|
| `analyzeProject` | `(cwd: string) => AnalysisResult` | Aggregates all three analyzers. Entry point for the `init` command. Exported from `analyzers/index.ts`. |
| `analyzeDotnet` | `(cwd: string) => string \| null` | Detects `.csproj`/`.sln`, parses `<TargetFramework>`. Exported from `analyzers/dotnet.ts`. |
| `analyzeNode` | `(cwd: string) => string \| null` | Detects `package.json`, cascades through version sources. Exported from `analyzers/node.ts`. |
| `analyzeCompose` | `(cwd: string) => boolean` | Checks for any of 4 recognized Compose filenames. Exported from `analyzers/compose.ts`. |

---

## Key Behaviors

1. **`.NET` detection — file scan**: `analyzeDotnet` calls `readdirSync(cwd)`. If that throws (e.g., directory unreadable), returns `null`. Looks for the first `.csproj` entry and any `.sln` entry.

2. **`.NET` detection — version extraction**: If a `.csproj` is found, reads it and tries `<TargetFramework>` first, then `<TargetFrameworks>` (taking the first `;`-separated entry). Version strings like `net8.0` → `"8.0"`, `netcoreapp3.1` → `"3.1"`, `net48` → `"4.8"`. Unrecognized formats → `"unknown"`.

3. **`.NET` detection — fallback chain**:
   - `.csproj` found, version parsed → return version string
   - `.csproj` found, no `<TargetFramework>` → return `"unknown"`
   - Only `.sln` found (no `.csproj` at root) → return `"unknown"`
   - Neither found → return `null`

4. **`Node.js` detection — presence gate**: `analyzeNode` checks for `package.json` first. If absent → `null`. No further checks.

5. **`Node.js` detection — version cascade**: With `package.json` present, tries three sources in order:
   1. `pkg.engines?.node` — parsed from `package.json` JSON (catches malformed JSON silently)
   2. `.nvmrc` — reads and trims; used if non-empty
   3. `.node-version` — reads and trims; used if non-empty
   If none yield a value → `"unknown"`

6. **`Docker Compose` detection**: `analyzeCompose` uses `COMPOSE_FILES.some(file => existsSync(join(cwd, file)))`. Checks all 4 variants; returns `true` on first match.

7. **Aggregate**: `analyzeProject` returns `{ dotnet: analyzeDotnet(cwd), node: analyzeNode(cwd), compose: analyzeCompose(cwd) }`. All three run unconditionally — no short-circuiting.

---

## Key Components

| File | Responsibility |
|------|----------------|
| `packages/cli/src/analyzers/index.ts` | Barrel and aggregator. Exports `AnalysisResult` interface and `analyzeProject`. |
| `packages/cli/src/analyzers/dotnet.ts` | `.NET` detection. Exports `analyzeDotnet`. Contains `parseFrameworkVersion` helper. |
| `packages/cli/src/analyzers/node.ts` | `Node.js` detection. Exports `analyzeNode`. Three-source version cascade. |
| `packages/cli/src/analyzers/compose.ts` | Docker Compose detection. Exports `analyzeCompose`. Contains `COMPOSE_FILES` constant. |

### Dependency Graph

```
analyzers/index.ts
  ├── analyzers/dotnet.ts   (calls analyzeDotnet)
  ├── analyzers/node.ts     (calls analyzeNode)
  └── analyzers/compose.ts  (calls analyzeCompose)

each analyzer imports:
  node:fs  (readdirSync / readFileSync / existsSync)
  node:path (join)

consumers:
  commands/init.ts
    └── analyzeProject(cwd) → AnalysisResult
          drives patchDockerfile + patchDevcontainer calls
```

---

## Features & Acceptance Criteria

### Feature: .NET project detection with version

- **AC1**: A `.csproj` containing `<TargetFramework>net8.0</TargetFramework>` returns `dotnet: "8.0"`.
- **AC2**: A `.csproj` containing `<TargetFrameworks>net8.0;net6.0</TargetFrameworks>` returns `dotnet: "8.0"` (first entry only).
- **AC3**: A `.csproj` with no `<TargetFramework>` or `<TargetFrameworks>` element returns `dotnet: "unknown"`.
- **AC4**: A `.sln` present with no `.csproj` at root returns `dotnet: "unknown"`.
- **AC5**: No `.csproj` or `.sln` present returns `dotnet: null`.
- **AC6**: If `readdirSync` throws (unreadable directory), returns `dotnet: null`.

### Feature: .NET framework string parsing

- **AC1**: `net8.0` → `"8.0"`
- **AC2**: `netcoreapp3.1` → `"3.1"`
- **AC3**: `net48` → `"4.8"`
- **AC4**: Unrecognized format (e.g., `net-android`) → `"unknown"`

### Feature: Node.js project detection with version cascade

- **AC1**: No `package.json` in `cwd` → `node: null`.
- **AC2**: `package.json` with `"engines": { "node": ">=20" }` → `node: ">=20"`.
- **AC3**: `package.json` present, no `engines.node`, `.nvmrc` contains `20.11.0` → `node: "20.11.0"`.
- **AC4**: `package.json` present, no `engines.node`, no `.nvmrc`, `.node-version` contains `20` → `node: "20"`.
- **AC5**: `package.json` present, none of the three sources found → `node: "unknown"`.
- **AC6**: Malformed `package.json` (JSON parse error) — falls through to `.nvmrc` / `.node-version` check.
- **AC7**: `engines.node` takes precedence over `.nvmrc` which takes precedence over `.node-version`.

### Feature: Docker Compose detection

- **AC1**: `docker-compose.yml` present → `compose: true`.
- **AC2**: `docker-compose.yaml` present → `compose: true`.
- **AC3**: `compose.yml` present → `compose: true`.
- **AC4**: `compose.yaml` present → `compose: true`.
- **AC5**: None of the four filenames present → `compose: false`.

### Feature: Aggregate result drives patching

- **AC1**: `{ dotnet: "8.0", node: null, compose: true }` → `.NET 8.0` Dockerfile block + Compose network patch; no Node.js block.
- **AC2**: `{ dotnet: "unknown", node: null, compose: false }` → fallback `.NET` block (dotnet-sdk-8.0); no Compose patch.
- **AC3**: `{ dotnet: null, node: null, compose: false }` → no Dockerfile blocks, no devcontainer.json patches beyond base template.

---

## Open Questions

<!-- Gaps, ambiguities, or things worth revisiting -->

- **No tests for analyzers**: The analyzer domain has zero test files. The specs in `openspec/` define behavior, but there is no automated coverage for the detection logic, version parsing edge cases, or cascade priority. This is a gap — a regression in `parseFrameworkVersion` or the Node cascade would be silent.
- **Non-recursive scan**: Detection is intentionally top-level only. A `.NET` monorepo with `*.csproj` only in subdirectories will not be detected. Is a `--depth` option or recursive search ever needed?
- **`.nvmrc` with alias content**: `.nvmrc` files sometimes contain aliases like `"lts/iron"` or `"node"`. `analyzeNode` returns these strings verbatim. `extractNodeMajor` in the patcher handles `"lts/iron"` by returning the fallback `"20"` (no digits). The round-trip is safe but lossy.
- **Malformed `.nvmrc`**: An empty `.nvmrc` (after trim) is skipped correctly. A whitespace-only file is also skipped. But a file with only newlines could behave differently depending on trim behavior.
- **Multiple `.csproj` files**: `readdirSync` returns them in filesystem order; `Array.find` picks the first one. If multiple `.csproj` files exist at the root, the version is taken from whichever comes first alphabetically or by inode — not specified or tested.
