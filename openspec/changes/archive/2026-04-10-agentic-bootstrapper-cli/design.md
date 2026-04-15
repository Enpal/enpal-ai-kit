## Context

Brownfield teams adopting AI coding agents (Claude Code, Cursor, etc.) need a properly configured devcontainer before any agent workflow can function. Today that setup is manual, inconsistently documented, and varies per project stack. `enpaldev init` automates Layer 0 of this onboarding: stamp a canonical devcontainer template and patch it for the detected project.

The canonical base image is `enpalcoresrvsglobsccr.azurecr.io/core-plat/claude-dev-container:latest`. This image is managed by the platform team and contains the agentic toolchain. The CLI's job is to lay down the files that point to it and patch them for the host project's stack.

## Goals / Non-Goals

**Goals:**
- Ship a zero-config `npx enpaldev init` command that produces a working devcontainer for any project
- Detect .NET, Node.js, and Docker Compose and inject the right Dockerfile blocks / devcontainer patches
- Keep runtime dependencies minimal (≤2) so `npx` cold-start stays fast
- Ship templates inside the CLI package — no network fetches at runtime

**Non-Goals:**
- Brownfield merge / idempotent re-init when `devcontainer.json` already exists (deferred)
- VS Code Devcontainer Features spec support (deferred — raw Dockerfile instructions for now)
- Layer 1+ agentic workflow setup (CLAUDE.md, memory, hooks) — future scope
- Any LLM calls at this layer — pure file heuristics

## Decisions

### Template stamper, not generator

**Decision:** `init` copies a canonical `devcontainer.json` + `Dockerfile` from templates bundled in the package, then applies targeted patches. It does NOT generate files from scratch.

**Rationale:** The canonical base image encodes platform team decisions about toolchain versions, extensions, and settings. A generator would require the CLI to re-encode all of that and drift over time. A stamper delegates authority to the template; the CLI only adds project-specific supplements.

**Alternative considered:** Generate from schema/config. Rejected — too much churn as the base image evolves; forces the CLI to track platform changes.

---

### Dockerfile patching via append blocks

**Decision:** When a stack is detected, append a clearly-marked install block to the `Dockerfile`. No in-place line surgery.

**Rationale:** Appending is safe, idempotent-friendly (detectable by marker comment), and easy to read. Line-level patch strategies (diff/apply) break on template changes.

**Blocks:**
- .NET detected → append `# [enpaldev] .NET SDK` install block
- Node detected → append `# [enpaldev] Node.js` install block

---

### devcontainer.json patching via JSON merge

**Decision:** Parse `devcontainer.json` as JSON, merge detected additions (e.g., `runArgs` for Compose network), write back with consistent formatting.

**Rationale:** JSON merge is the right semantic operation for structured config. String-level patching would break on whitespace/ordering differences.

**Scope:** Only `runArgs` / network additions for Compose detection at this layer.

---

### Templates shipped as tsup assets

**Decision:** `templates/` lives inside `packages/cli/` and is copied to `dist/` by tsup's asset copying. No runtime network fetch.

**Rationale:** `npx` users get a self-contained package. No dependency on registry, CDN, or Azure at template-read time. Template updates ship with CLI releases.

**Trade-off:** Template updates require a CLI version bump. Accepted — versioned coupling is preferable to silent template drift.

---

### Stack: TypeScript + tsup + pnpm workspaces

**Decision:** TypeScript source, `tsup` for zero-config bundling, `pnpm` workspaces monorepo from day one.

**Rationale:** `tsup` produces a single CJS entry point suitable for `npx` without complex rollup config. pnpm workspaces enables future `packages/core` extraction without API changes. TypeScript gives type safety and IDE support for contributors.

---

### Runtime deps: @clack/prompts + citty only

**Decision:** Exactly two runtime deps.

- `@clack/prompts` — handles the entire interactive init flow: prompts, spinners, color (ships `picocolors` internally, no separate dep needed)
- `citty` — subcommand routing + argument parsing (UnJS, TS-native, near-zero transitive deps)

**Rationale:** Every additional runtime dep increases `npx` cold-start time and attack surface. Both chosen libs are lean, TS-native, and actively maintained by the UnJS ecosystem.

---

### `az` CLI check is non-fatal warn

**Decision:** `init` checks for `az` in `$PATH` and emits a warning if absent, but does not abort.

**Rationale:** The `initializeCommand` in the template runs `az acr login` to pull the base image. Without `az`, the devcontainer won't build — but the files are still valid and the user may install `az` afterwards. Aborting would be too aggressive; a warning + docs link is the right balance.

## Risks / Trade-offs

- **Brownfield collision** → Template overwrites any existing `devcontainer.json`/`Dockerfile`. Mitigation: detect existing files and prompt before overwriting (scope for a follow-up; for now, document clearly).
- **Template drift** → Base image changes (new extensions, settings) won't reach users until CLI is republished. Mitigation: semantic versioning + changelog discipline; defer runtime-fetch option to a later layer.
- **Analyzer false positives** → `package.json` at the root of a .NET monorepo could trigger Node.js detection. Mitigation: analyzers search cwd, so project structure is the user's responsibility; prompt confirms detected stack before patching.
- **tsup asset copy** → tsup must be configured to copy `templates/` to `dist/`; forgetting breaks the stamp step silently. Mitigation: integration smoke test as part of CI.

## Open Questions

- **Brownfield merge strategy**: When `devcontainer.json` already exists, how do we merge without clobbering user config? (deferred to a future change)
- **Devcontainer feature model**: VS Code Features spec vs. raw Dockerfile instructions for ecosystem compatibility? (deferred)
- **npm publish strategy**: Scoped (`@enpal/enpaldev`) vs unscoped (`enpaldev`)? Internal Azure Artifacts registry vs npmjs? (pre-ship decision needed)
- **`packages/core` extraction trigger**: When does shared logic warrant its own package? (defer until a second consumer appears)
