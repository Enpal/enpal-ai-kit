## 1. Monorepo & Package Scaffolding

- [x] 1.1 Create `pnpm-workspace.yaml` at repo root declaring `packages/*`
- [x] 1.2 Create root `package.json` (private, no scripts yet)
- [x] 1.3 Create `packages/cli/package.json` with name `enpaldev`, bin entry `./dist/index.js`, and runtime deps (`@clack/prompts`, `citty`)
- [x] 1.4 Create `packages/cli/tsconfig.json` targeting Node 18+, ESNext modules
- [x] 1.5 Create `packages/cli/tsup.config.ts` with CJS entry, asset copy for `templates/`
- [x] 1.6 Run `pnpm install` and verify lockfile resolves

## 2. Canonical Templates

- [x] 2.1 Add `packages/cli/templates/devcontainer.json` using the canonical base image (`enpalcoresrvsglobsccr.azurecr.io/core-plat/claude-dev-container:latest`)
- [x] 2.2 Add `packages/cli/templates/Dockerfile` with `FROM` pointing to the canonical base image and clearly-marked patch zones for stack install blocks

## 3. Project Analyzers

- [x] 3.1 Create `packages/cli/src/analyzers/dotnet.ts` — scan cwd for `*.csproj` / `*.sln`; parse `<TargetFramework>` from `.csproj` to extract version; return `string | null` (`"8.0"`, `"unknown"`, or `null`)
- [x] 3.2 Create `packages/cli/src/analyzers/node.ts` — check cwd for `package.json`; resolve version from `engines.node` → `.nvmrc` → `.node-version` in order; return `string | null` (`"20"`, `"unknown"`, or `null`)
- [x] 3.3 Create `packages/cli/src/analyzers/compose.ts` — check cwd for `docker-compose.yml`, `docker-compose.yaml`, `compose.yml`, `compose.yaml`, return `boolean`
- [x] 3.4 Create `packages/cli/src/analyzers/index.ts` — run all three analyzers and return `{ dotnet: string | null, node: string | null, compose: boolean }` result object

## 4. Patching Logic

- [x] 4.1 Create `packages/cli/src/patcher/dockerfile.ts` — append versioned `# [enpaldev] .NET SDK` install block when `dotnet` is non-null (use version string to pin SDK; fall back to latest-stable when `"unknown"`), same for Node.js
- [x] 4.2 Create `packages/cli/src/patcher/devcontainer.ts` — JSON-merge `runArgs` / network additions when `compose: true`
- [x] 4.3 Write unit tests for both patchers covering each detection flag combination

## 5. Init Command

- [x] 5.1 Create `packages/cli/src/commands/init.ts` with the `citty` command definition
- [x] 5.2 Implement `az` CLI presence check (`which az`) with non-fatal `@clack/prompts` warning
- [x] 5.3 Run analyzers and display detected stack summary via `@clack/prompts`
- [x] 5.4 Prompt user to confirm before writing (cancel = clean exit)
- [x] 5.5 Check for existing `.devcontainer/` files and prompt for overwrite confirmation if found
- [x] 5.6 Read templates from bundled `dist/templates/`, apply patches, write to `.devcontainer/`
- [x] 5.7 Display success banner listing each written file path

## 6. CLI Entry Point

- [x] 6.1 Create `packages/cli/src/index.ts` — wire `citty` root command with `init` subcommand
- [x] 6.2 Add shebang (`#!/usr/bin/env node`) and ensure `bin` file is executable after build

## 7. Build & Smoke Test

- [x] 7.1 Add `build` and `dev` scripts to `packages/cli/package.json`
- [x] 7.2 Build the package (`pnpm --filter enpaldev build`) and verify `dist/` output includes `index.js` and `templates/`
- [x] 7.3 Smoke-test: run `node dist/index.js init` in a temp directory and confirm `.devcontainer/` files are created
- [x] 7.4 Add root-level `build` script that delegates to workspace packages
