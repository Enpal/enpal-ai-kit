---
name: Remove npm analyzer hotfix
description: Exploring the safest way to remove/disable the Node.js analyzer to prevent double-installation of Node.js in generated Dockerfiles
type: exploration
date: 2026-04-14
---

# Remove npm analyzer hotfix

**Date:** 2026-04-14
**Topic:** Remove the Node.js/npm analyzer because the base template now installs Node directly for enpalspec, causing double-installation and broken image builds.

## Context

The `enpaldev init` pipeline is:

```
analyzeProject(cwd)
    └─ analyzeNode(cwd)    ← detects package.json → returns version string
    └─ analyzeDotnet(cwd)
    └─ analyzeCompose(cwd)
         │
         ▼
patchDockerfile(rawDockerfile, { node, dotnet, compose })
    └─ if node !== null → appends nodesource install block
```

The **base template Dockerfile** already has a hardcoded Node.js install for enpalspec:

```dockerfile
USER root
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm \
    && git clone https://github.com/Enpal/enpalspec /tmp/enpalspec \
    && cd /tmp/enpalspec && pnpm install && pnpm build && npm install -g .
USER vscode

# ---- [enpaldev] patch zone ----
```

When `analyzeNode` detects a `package.json` (true for nearly every project), it appends
**another** nodesource install below the patch zone. The idempotency guard checks for
`# [enpaldev] Node.js` — a marker that doesn't exist in the base template's install block —
so it never fires, and Node.js gets installed twice. This breaks the image.

## Root Cause Diagram

```
Template Dockerfile
──────────────────────────────────────────────────────
RUN curl .../setup_22.x | bash -                 ← Node 22 for enpalspec
    && npm install -g pnpm
    && git clone enpalspec && npm install -g .
──────────────────────────────────────────────────────
# ---- [enpaldev] patch zone ----

        ↓ analyzeNode finds package.json (e.g. version "20")
        ↓ patchDockerfile appends:

# [enpaldev] Node.js                             ← conflict! Node 20 over Node 22
RUN curl .../setup_20.x | bash -
    && apt-get install -y nodejs
──────────────────────────────────────────────────────
```

The idempotency check never fires because the template's inline install
doesn't include the `# [enpaldev] Node.js` marker.

## Options

### Option A — Remove the Node.js analyzer entirely (hotfix)
- Remove `analyzeNode` from `analyzeProject`
- Remove `node` from `AnalysisResult`
- Remove the node branch from `patchDockerfile`
- **Impact:** No project will ever get a Node.js install appended
- **Risk:** Low — base template already handles Node for enpalspec; most devcontainer bases include Node anyway
- **Scope:** ~20 lines removed across 3 files + test updates

### Option B — Add NODE_MARKER to the template's inline install
- Insert `# [enpaldev] Node.js` comment before the existing nodesource block in `Dockerfile`
- Idempotency check fires → node block never double-appended
- **Impact:** Preserves the analyzer for future use
- **Risk:** Medium — the marker would have to be maintained; the appended version would still potentially mismatch the hardcoded 22

### Option C — Make the template node-less; let the patcher always handle it
- Remove the inline nodesource+enpalspec install from the template
- Let the analyzer detect the version and append it via patcher
- Also append enpalspec install after the node block
- **Impact:** Cleaner separation, patcher owns all Node installation
- **Risk:** Higher complexity, not a hotfix

## Rounds

*(none yet — free exploration phase)*

## Insights & Decisions

- **Decision: Option A — remove the Node.js analyzer entirely.**
  The base template already hardcodes Node 22 for enpalspec, so the analyzer's version
  detection adds no value and causes a double-installation that breaks the image build.
- Scope: delete `analyzeNode` from `src/analyzers/node.ts` + remove from `index.ts`,
  remove `node` branch from `patchDockerfile`, remove `node` from `AnalysisResult`,
  remove `node` display logic from `initCommand`, update/remove affected tests.

## Open Questions

- *(none — decision is clear)*
