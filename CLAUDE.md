# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

`enpal-ai-kit` is a **Layer 0 devcontainer bootstrapper CLI**. It stamps a canonical Claude Code devcontainer into brownfield projects and patches it for the detected tech stack. Zero auth barriers — no GitHub token, no `az login`, no private registry pull. The base image (`ghcr.io/enpal/enpal-ai-kit:latest`) is public and pre-baked with Claude Code, enpalspec, and supporting tools.

Template stamper only — never modifies the base image `FROM` line, only appends below a comment boundary.

## Development Commands

```bash
pnpm build    # Compile TypeScript → dist/ (CJS, node18)
pnpm dev      # Watch mode
pnpm test     # Run all tests (vitest run)
pnpm exec vitest run src/patcher/dockerfile.test.ts  # single file
```

## Architecture

### Layer Boundaries (strict — no I/O in analyzers or patchers)

| Layer | Path | Rule |
|-------|------|------|
| Analyzers | `src/analyzers/` | Pure `(cwd: string) → string \| null \| boolean` |
| Patchers | `src/patcher/` | Pure `(content: string, options) → string` |
| Commands | `src/commands/` | All I/O: reads files, calls analyzers/patchers, writes output, prompts |

### Template System

`templates/` → copied by tsup to `dist/` root via `publicDir: "templates"` + `onSuccess` cp for dotfiles. Loaded at runtime with `path.join(__dirname, filename)`. Regression test guards this — do not change it.

### Key Patterns

- **Idempotency**: check for marker before patching — `if (content.includes("# [enpal-ai-kit] marker")) return content;`
- **Graceful fallbacks**: `return version ?? "20";`
- **User cancellation**: `cancel("Aborted — no files written."); process.exit(0);`

## Coding Style

- TypeScript strict mode, 2-space indent, double quotes, semicolons
- `camelCase` / `PascalCase` / `UPPER_SNAKE_CASE`
- `node:` protocol for built-ins; `.js` extensions on local imports (CJS output)
- No `any`

## Testing

Tests colocated with source (`feature.test.ts`). Explicit vitest imports. Cover: correctness, idempotency, edge cases, template asset location regression.

## Base Image

`base/Dockerfile` builds the GHCR base image. Published to `ghcr.io/enpal/enpal-ai-kit:latest` via `.github/workflows/image-build.yml` on push to `main` (path filter `base/**`), weekly schedule, and `workflow_dispatch`.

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
- **New template**: drop in `templates/` — tsup copies automatically (dotfiles need explicit cp in `onSuccess`)
- **Runtime deps**: keep minimal — every dep impacts `npx` cold-start time
