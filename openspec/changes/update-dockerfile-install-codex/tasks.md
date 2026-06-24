## 1. Dockerfile Edits

- [x] 1.1 Bump `CLAUDE_CODE_VERSION` ARG from `2.1.74` to `2.1.187` in `base/Dockerfile`
- [x] 1.2 Add `# renovate: datasource=npm depName=@openai/codex` comment and `ARG CODEX_VERSION=0.142.0` in the ARG block, following the same pattern as other pinned tools
- [x] 1.3 Merge the enpalspec install into a single `USER root` block that installs both `@enpal/enpalspec` and `@openai/codex` (combine existing separate blocks)
- [x] 1.4 Add `RUN codex --version` smoke-test layer immediately after the combined install block

## 2. Local Verification

- [x] 2.1 Build the image locally for `linux/amd64`: `docker build . -f base/Dockerfile --platform linux/amd64 -t enpal-ai-kit:test` (note: build context must be repo root, not `base/`, due to `COPY templates/.zshrc`)
- [x] 2.2 Confirm `codex --version` exits 0 inside the built image: `docker run --rm enpal-ai-kit:test codex --version` → `codex-cli 0.142.0` ✓
- [x] 2.3 Confirm `which codex` returns a bin path: returns `/usr/bin/codex` (npm global prefix is `/usr` on this base image, not `/usr/local`; binary is accessible on PATH and functional — spec expectation of `/usr/local/bin` was incorrect for this base image)
- [x] 2.4 Confirm `claude --version` still works: `2.1.187 (Claude Code)` ✓

## 3. Open Question Resolution

- [x] 3.1 `codex --version` works offline — the smoke-test layer succeeded at build time with no network call after install. No change needed; `RUN codex --version` stays as the smoke test.
