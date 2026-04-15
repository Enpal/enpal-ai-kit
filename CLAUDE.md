# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

`enpaldev` is a **Layer 0 devcontainer bootstrapper CLI**. It stamps canonical devcontainer templates into brownfield projects and patches them for the detected tech stack. Template stamper only — never modifies the base image `FROM` line, only appends below a comment boundary.

## Development Commands

```bash
pnpm --filter enpaldev build    # Compile TypeScript → dist/ (CJS, node18)
pnpm --filter enpaldev dev      # Watch mode
pnpm --filter enpaldev test     # Run all tests (vitest run)
pnpm --filter enpaldev exec vitest run src/patcher/dockerfile.test.ts  # single file
```

## Architecture

See [`docs/domain-index.md`](docs/domain-index.md) for full domain documentation:
- [Init Command](docs/domain-init-command.md) — analyze → confirm → patch → write flow
- [Patcher](docs/domain-patcher.md) — pure string-transformation functions
- [Analyzer](docs/domain-analyzer.md) — pure FS-read stack detection

### Layer Boundaries (strict — no I/O in analyzers or patchers)

| Layer | Path | Rule |
|-------|------|------|
| Analyzers | `src/analyzers/` | Pure `(cwd: string) → string \| null \| boolean` |
| Patchers | `src/patcher/` | Pure `(content: string, options) → string` |
| Commands | `src/commands/` | All I/O: reads files, calls analyzers/patchers, writes output, prompts |

### Template System

`packages/cli/templates/` → copied by tsup to `dist/` root via `publicDir: "templates"`. Loaded at runtime with `path.join(__dirname, filename)`. Regression test guards this — do not change it.

### Key Patterns

- **Idempotency**: check for marker before patching — `if (content.includes("# [enpaldev] marker")) return content;`
- **Graceful fallbacks**: `return version ?? "20";`
- **External probes**: `try { execSync("which az", { stdio: "pipe" }); return true; } catch { return false; }`
- **User cancellation**: `cancel("Aborted — no files written."); process.exit(0);`

## Coding Style

- TypeScript strict mode, 2-space indent, double quotes, semicolons
- `camelCase` / `PascalCase` / `UPPER_SNAKE_CASE`
- `node:` protocol for built-ins; `.js` extensions on local imports (CJS output)
- No `any`

## Testing

Tests colocated with source (`feature.test.ts`). Explicit vitest imports. Cover: correctness, idempotency, edge cases, template asset location regression.

## OpenSpec Workflow

All non-trivial changes follow an OpenSpec lifecycle:

```
openspec/changes/{slug}/
├── .openspec.yaml
├── proposal.md / design.md / tasks.md
└── specs/{capability}/spec.md
```

Skills: `/enpalspec:propose` → `/enpalspec:apply` → `/enpalspec:verify` → `/enpalspec:archive`

## Extending the CLI

- **New analyzer**: `src/analyzers/{name}.ts` pure export + add to `src/analyzers/index.ts`
- **New patcher**: `src/patcher/{name}.ts` pure `(content, opts) → string` with idempotency guard
- **New command**: `defineCommand` from citty + register in `src/index.ts`
- **New template**: drop in `packages/cli/templates/` — tsup copies automatically
- **Runtime deps**: keep minimal — every dep impacts `npx` cold-start time
