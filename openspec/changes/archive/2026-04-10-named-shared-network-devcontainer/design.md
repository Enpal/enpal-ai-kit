## Context

`patchDevcontainer` currently injects `--network=host` into `devcontainer.json`'s `runArgs` when Docker Compose is detected. Host networking removes all container network isolation, which is a security concern in CI environments and on multi-user machines. The fix is to instead connect the devcontainer to a named Docker bridge network — giving it access to Compose services without losing isolation from the host.

The patcher is a pure function `(content: string, opts: { compose: boolean }) → string`. The `init` command calls it at `commands/init.ts:121`.

## Goals / Non-Goals

**Goals:**
- Replace `--network=host` with `--network=<name>` in the generated `devcontainer.json`
- Use a sensible default network name (`enpaldev-shared`) if none is supplied
- Keep the patcher pure and idempotent
- Update the `init` command to pass the network name through

**Non-Goals:**
- Prompting the user to enter a custom network name during `init` (hardcoded default only)
- Creating or managing the Docker network itself (the user's `docker-compose.yml` defines it)
- Supporting multiple named networks

## Decisions

### 1. Network name as a patcher option (not hardcoded)

The patcher signature changes from `{ compose: boolean }` to `{ compose: boolean; networkName?: string }`. The `init` command passes the default `"enpaldev-shared"`, but callers can override it.

**Why**: Keeps the patcher reusable and testable without coupling it to a specific name. The init command is the right place to own the default.

**Alternative considered**: Hardcode `"enpaldev-shared"` inside the patcher. Rejected — it would make the patcher harder to test and impossible to reuse for different named networks.

### 2. Default network name: `enpaldev-shared`

**Why**: Namespaced to the tool (`enpaldev-`) to avoid collisions with other Docker networks. `-shared` signals intent (shared between devcontainer and compose services). Short and readable in a `docker network ls` listing.

### 3. Idempotency check updated

The existing guard checks `runArgs.includes("--network=host")`. This will be replaced with a check for `runArgs.some(a => a.startsWith("--network="))` so re-running after any `--network=` injection is a no-op.

**Why**: Prevents double-injection if a future caller already set a `--network=` flag.

### 4. No changes to `devcontainer.json` template

The base template does not pre-populate `runArgs`. The patcher already handles initializing the array when absent. No template change needed.

## Risks / Trade-offs

- **[Risk] Docker network must exist before devcontainer starts** → The user's `docker-compose.yml` must declare the network as external, or the Docker Compose project must be running. Mitigation: document in the generated file comment (or in CLI output).
- **[Risk] `--network=host` was a working default for many users** → Breaking change for existing generated files. Mitigation: labeled **BREAKING** in proposal; existing `.devcontainer/` directories are not auto-patched (user re-runs `enpaldev init`).

## Open Questions

- Should the init command display the chosen network name in the "Detected stack" note? (Low priority — easy to add later.)
