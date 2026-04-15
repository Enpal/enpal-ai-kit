## Why

Onboarding a brownfield project to AI-assisted development (Claude Code, Cursor, etc.) requires a properly configured devcontainer — a task that is repetitive, error-prone, and poorly documented. `enpaldev init` eliminates this friction by stamping a canonical devcontainer template and patching it based on what the project actually contains.

## What Changes

- Introduce the `enpaldev` CLI package (TypeScript, distributed via `npx`)
- Add `init` subcommand that stamps a devcontainer template and patches it for the detected project stack
- Add project analyzers that detect .NET, Node.js, and Docker Compose presence via file heuristics
- Ship canonical `devcontainer.json` + `Dockerfile` templates inside the CLI package (no runtime fetching)
- Patch `Dockerfile` with SDK install blocks when .NET or Node is detected
- Patch `devcontainer.json` `runArgs` / network config when Docker Compose is detected
- Warn (non-fatal) if `az` CLI is absent, since the base image requires it for `initializeCommand`

## Capabilities

### New Capabilities

- `cli-init`: The `enpaldev init` interactive command — prompts user, runs analyzers, stamps template, applies patches, and emits the final devcontainer files
- `project-analyzer`: File-heuristic detection of .NET (`.csproj`/`.sln`), Node.js (`package.json`), and Docker Compose (`docker-compose.yml`/`compose.yaml`) in the target project

### Modified Capabilities

## Impact

- **New package**: `packages/cli` — TypeScript CLI, built with `tsup`, distributed as `enpaldev`
- **Runtime deps added**: `@clack/prompts` (interactive UX), `citty` (subcommand routing)
- **Dev deps added**: `typescript`, `tsup`, `@types/node`
- **Monorepo root**: `pnpm-workspace.yaml` + root `package.json` (private)
- **Templates**: `packages/cli/templates/devcontainer.json` + `Dockerfile` shipped as tsup assets
- **No external systems affected** — purely local file generation, no network calls at runtime
