## Context

enpaldev is a pnpm monorepo with a single CLI package (`packages/cli`). The build system is tsup, tests run via vitest, and the package manager is pinned to `pnpm@10.33.0` via the `packageManager` field in `package.json`. There is no existing CI configuration. Azure Pipelines is the chosen CI platform.

## Goals / Non-Goals

**Goals:**
- Automated build and test gate on every PR targeting `main` and every push to `main`
- Test results visible in the Azure Pipelines UI (not just raw logs)
- Zero new runtime or devDependencies
- Pipeline executes in ~60s or less on a clean agent

**Non-Goals:**
- Caching of `node_modules` or the pnpm store (adds complexity, skipped for now)
- Publishing or releasing the package
- Linting (deferred to a separate change)
- Matrix testing across multiple Node versions

## Decisions

### D1: Use `corepack enable` to install pnpm

**Decision:** Enable pnpm via Node's built-in corepack rather than `npm install -g pnpm`.

**Rationale:** The `packageManager: "pnpm@10.33.0"` field in `package.json` is already authoritative. `corepack enable` reads that field and activates the exact pinned version — no version drift, no separate install step.

**Alternatives considered:**
- `npm install -g pnpm` — works but ignores the pinned version; risk of mismatch
- `pnpm/action-setup` GitHub Action equivalent — not applicable on Azure Pipelines without a marketplace task

### D2: JUnit XML reporter for vitest

**Decision:** Run vitest with `--reporter=default --reporter=junit --outputFile=../../test-results/junit.xml` and publish results with the `PublishTestResults@2` task.

**Rationale:** The JUnit reporter is built into vitest with no additional installation. `PublishTestResults@2` is a first-party Azure task that renders pass/fail counts and individual test names in the pipeline UI.

**Note on path:** vitest runs from `packages/cli/`, so `../../test-results/junit.xml` resolves to the repo root's `test-results/junit.xml`. The `PublishTestResults` task then picks it up from the root.

**Alternatives considered:**
- stdout-only (default reporter) — no structured results visible in Azure UI; failures require reading raw logs

### D3: `condition: always()` on PublishTestResults

**Decision:** Publish test results even when the test step fails.

**Rationale:** When tests fail, the most useful thing the pipeline can show is *which* tests failed. Without `condition: always()`, a failing test step skips result publication and you only see a raw error.

## Risks / Trade-offs

- **corepack availability** — corepack ships with Node 18+ but may need `corepack enable` to activate. On `ubuntu-latest` with Node 20 via `NodeTool@0`, this is safe. → Mitigation: none needed; corepack is stable on Node 20.
- **outputFile path** — the `../../` relative path is tied to vitest running from `packages/cli/`. If the monorepo structure changes, this path breaks. → Mitigation: document in the pipeline YAML with a comment.
- **No caching** — a clean `pnpm install` on every run adds ~20-30s. Acceptable for a small repo. → Mitigation: can add caching later as a separate change.

## Open Questions

- Should `test-results/` be added to `.gitignore`? (Yes — it's generated output, not source.)
- Linter step: which tool? (Deferred to future exploration.)
