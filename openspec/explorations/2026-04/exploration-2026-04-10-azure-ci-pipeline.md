---
topic: azure-ci-pipeline
date: 2026-04-10
status: in-progress
---

# Exploration: Azure CI Pipeline

## Context

enpaldev is a TypeScript monorepo (pnpm workspaces) with a single package: `packages/cli`.
Build toolchain: tsup (bundler), vitest (tests), TypeScript strict mode.
No linter is currently configured.

Goal: Add an Azure Pipelines CI configuration that builds, tests, and lints the CLI on every PR/push.

## Rounds

### Round 1: Pipeline shape

**Triggers?** → PR to main + push to main
**Node version?** → Node 20 LTS only
**File location?** → `azure-pipelines.yml` at repo root
**Caching?** → No caching

### Round 2: Tooling details

**pnpm install method?** → `NodeTool` task + corepack (respects `packageManager: pnpm@10.33.0` in package.json)
**vitest output?** → JUnit XML reporter, written to `test-results/junit.xml`, published via `PublishTestResults` task

## Insights & Decisions

- Pipeline file: `azure-pipelines.yml` at repo root
- Triggers: `pr` + `trigger` both targeting `main`
- Agent pool: `ubuntu-latest`
- Node: `NodeTool@0` with `versionSpec: 20.x`
- pnpm: enabled via `corepack enable` (respects pinned version in package.json)
- Steps: install → build → test
- Test results: vitest `--reporter=junit --outputFile=test-results/junit.xml`, published with `PublishTestResults@2`
- Linter: deferred — to be explored separately

## Open Questions

- Which linter (ESLint, Biome, tsc --noEmit)? Deferred to a future exploration.
- Should `test-results/` be gitignored?
