## Context

`enpaldev init` stamps a base Dockerfile template and conditionally patches it for the
detected tech stack. The base image (`claude-dev-container:latest`) does not include
Node.js. The `enpalspec` CLI — a core Enpal developer tool — requires Node to run and is
not currently present in stamped devcontainers, so developers must install it manually
after container creation.

## Goals / Non-Goals

**Goals:**
- Every `enpaldev`-stamped devcontainer has `enpalspec` available at container start
- Node.js 22 (LTS) is present in every stamped devcontainer as the enpalspec runtime
- The Node.js patcher fallback version is updated from 20 → 22 for consistency

**Non-Goals:**
- Version-pinning `enpalspec` to a specific release tag (deferred)
- Conditional install based on project type or stack detection
- Using `postCreateCommand` or any lifecycle-hook mechanism
- Modifying the `initializeCommand` or any existing devcontainer.json fields

## Decisions

### 1. Bake into the base Dockerfile template, not a new patcher

A new `patchEnpalspec()` patcher would follow the existing code pattern but adds
complexity for zero benefit here — the install is always-on and unconditional. Adding
it directly to the template is simpler, requires no new code path, and keeps the patcher
layer for conditional, project-specific logic.

**Alternative considered**: postCreateCommand in devcontainer.json — rejected because it
runs on every container creation (no Docker layer cache), is slower, and diverges from
the existing Dockerfile-based install pattern.

### 2. Single combined RUN layer

Node 22 install and `npm install -g enpalspec` are chained in one `RUN` command. This
keeps the image layer count minimal and ensures enpalspec is available in the same layer
that provides its runtime.

```dockerfile
USER root
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g https://github.com/Enpal/enpalspec
USER vscode
```

### 3. Placement: above the patch zone boundary

The block is inserted between the "base layer" comment and the `[enpaldev] patch zone`
marker. This makes it part of the base image layer, built before any stack-specific
patches. Stack patchers (e.g. Node.js version override for Node projects) run in later
layers and take precedence if needed.

### 4. Update patcher fallback from Node 20 → Node 22

`patchDockerfile` uses `"20"` as a fallback in `extractNodeMajor` and `nodeBlock`. With
Node 22 now the base, keeping the fallback at 20 creates a version inconsistency (base
has 22, patcher overwrites with 20 for unrecognised versions). Both fallback strings are
updated to `"22"`.

## Risks / Trade-offs

- **GitHub install on every image build**: `npm install -g https://github.com/Enpal/enpalspec`
  always pulls from GitHub main. No version pinning means a broken push to `main` breaks
  all container builds. → Mitigation: acceptable for now; pin to a release tag when
  `enpalspec` is stable.

- **Redundant Node install for Node-flagged projects**: For projects where the Node.js
  patcher fires, Node is installed twice (base template + patch zone). The later layer
  wins; functionally correct, but slightly wasteful in image size. → Accepted trade-off;
  the patch zone version overrides for correctness.

- **`apt-get install nodejs` may conflict if Node is pre-installed in a future base image**:
  If `claude-dev-container` is ever updated to include Node, the RUN block becomes
  redundant but harmless (idempotent via apt). → No action needed now.

## Open Questions

- Should `enpalspec` be pinned to a release tag (e.g. `#v1.0.0`) once stable?
  Deferred — latest main is acceptable for now.
- If the base image is ever updated to include Node 22, should the base template block
  be removed or made conditional? Deferred — will be visible in Dockerfile review.
