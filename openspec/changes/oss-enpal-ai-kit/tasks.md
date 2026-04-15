## 1. Repo Scaffold

- [x] 1.1 Create new directory for `enpal-ai-kit` (outside this monorepo) and initialize a git repo
- [x] 1.2 Write `package.json` with `name: "enpal-ai-kit"`, `bin: { "enpal-ai-kit": "dist/index.cjs" }`, `packageManager`, and `dependencies` matching `enpaldev`
- [x] 1.3 Copy `tsconfig.json`, `tsup.config.ts`, and `vitest.config.ts` from `enpaldev`; update any `enpaldev` references to `enpal-ai-kit`
- [x] 1.4 Add `.gitignore` (node_modules, dist, *.tsbuildinfo)
- [x] 1.5 Copy `pnpm-lock.yaml` or run `pnpm install` to generate a fresh lockfile

## 2. Source Code

- [x] 2.1 Copy `src/analyzers/` (`dotnet.ts`, `compose.ts`, `index.ts`) unchanged
- [x] 2.2 Copy `src/patcher/` (`dockerfile.ts`, `devcontainer.ts`) unchanged — no `index.ts` exists in enpaldev patcher
- [x] 2.3 Copy `src/commands/init.ts`; remove the `az` CLI check and its non-fatal warning; rename `intro("enpaldev init")` → `intro("enpal-ai-kit init")`
- [x] 2.4 In `init.ts`, remove the enpalspec "Next steps" `note()` call from the outro
- [x] 2.5 Copy `src/index.ts`; update CLI `name`, `description`, and version to match `enpal-ai-kit`
- [x] 2.6 Copy `src/patcher/dockerfile.ts`; rename `DOTNET_MARKER` from `"# [enpaldev] .NET SDK"` to `"# [enpal-ai-kit] .NET SDK"`

## 3. Templates

- [x] 3.1 Create `templates/Dockerfile`: single `FROM ghcr.io/enpal/enpal-ai-kit:latest` line followed only by the `# ---- [enpal-ai-kit] patch zone ----` boundary comment — no additional RUN layers
- [x] 3.2 Create `templates/devcontainer.json`: set `"remoteUser": "node"`; update all mount targets and `containerEnv` from `vscode` to `node` (`/home/node/.claude`, `/home/node/.config/gh`, `/home/node/.gitconfig`; `CLAUDE_CONFIG_DIR: "/home/node/.claude"`); retain `--cap-add=NET_ADMIN`, `--cap-add=NET_RAW`, and `anthropic.claude-code` extension
- [x] 3.3 Copy `templates/.zshrc` unchanged from `enpaldev`
- [x] 3.4 Verify `tsup.config.ts` copies the `templates/` directory to `dist/` via `publicDir` (same pattern as `enpaldev`)

## 4. GitHub Actions — CLI CI

- [x] 4.1 Create `.github/workflows/ci.yml` with triggers: `push` to `main` and `pull_request` targeting `main`
- [x] 4.2 Add job steps: `actions/checkout`, `actions/setup-node@v4` (Node 20), `corepack enable`, `pnpm install --frozen-lockfile`
- [x] 4.3 Add build step: `pnpm build` (runs `tsup`)
- [x] 4.4 Add test step: `pnpm test` (runs `vitest run`)
- [x] 4.5 Confirm no `azure-pipelines.yml` file is present in the repo

## 5. Base Image & Image-Build Pipeline

- [x] 5.1 Create `base/Dockerfile` starting from `mcr.microsoft.com/devcontainers/base:ubuntu-24.04`; install Node.js LTS, `@anthropic-ai/claude-code`, `@enpal/enpalspec`, `gh`, `git-delta`, `fzf`, `jq`, zsh, and the network firewall script (mirror the existing enpaldev Dockerfile stack); replace every `vscode` user/path reference with `node` (`USER node`, `/home/node/.claude`, `/home/node/.config/gh`, etc.)
- [x] 5.2 Create `.github/workflows/image-build.yml` with triggers: `push` to `main` (path filter `base/**`), `schedule` (weekly cron), and `workflow_dispatch`
- [x] 5.3 Add image-build job steps: `actions/checkout`, `docker/login-action` (GHCR, `secrets.GITHUB_TOKEN`), `docker/build-push-action` targeting `ghcr.io/enpal/enpal-ai-kit:latest`
- [ ] 5.4 Set the GHCR package visibility to public in the GitHub org settings after first push
- [ ] 5.5 Trigger a manual `workflow_dispatch` run to publish the first `ghcr.io/enpal/enpal-ai-kit:latest` image before cutting the first CLI release

## 6. Tests

- [x] 6.1 Copy analyzer tests (`dotnet.test.ts`, `compose.test.ts`) and patcher tests (`dockerfile.test.ts`, `devcontainer.test.ts`); in `dockerfile.test.ts` update all `"# [enpaldev] .NET SDK"` assertions to `"# [enpal-ai-kit] .NET SDK"`
- [x] 6.2 Add template asset regression test: verify `dist/Dockerfile` starts with `FROM ghcr.io/enpal/enpal-ai-kit:latest` and contains no `RUN npm install` above the patcher boundary
- [x] 6.3 Add template asset regression test: verify `dist/devcontainer.json` contains `"remoteUser": "node"` and `/home/node/.claude` after build
- [x] 6.4 Add `init.ts` unit test: verify the az CLI check is absent (no call to `execSync("which az", ...)`)
- [x] 6.5 Add `init.ts` unit test: verify the enpalspec `note()` call is absent from the outro path
- [x] 6.6 Run full test suite (`pnpm test`) — all tests must pass

## 7. Build & Validation

- [x] 7.1 Run `pnpm build` and confirm `dist/index.cjs`, `dist/Dockerfile`, `dist/devcontainer.json`, `dist/.zshrc` are all present
- [x] 7.2 Run `node dist/index.cjs init` in a scratch directory and verify the three devcontainer files are stamped correctly
- [ ] 7.3 Verify container builds successfully with `docker build .devcontainer/` after the base image has been published to GHCR (task 5.5 must be complete first)
