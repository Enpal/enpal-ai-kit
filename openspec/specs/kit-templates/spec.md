## ADDED Requirements

### Requirement: Dockerfile uses the enpal-ai-kit GHCR base image
The `enpal-ai-kit` Dockerfile template SHALL use `ghcr.io/enpal/enpal-ai-kit:latest` as its base image. This image is built and published by the image-build pipeline and already contains Node.js, Claude Code CLI, enpalspec, `gh`, `fzf`, `jq`, zsh, and the network firewall script.

#### Scenario: Base image is the enpal-ai-kit GHCR image
- **WHEN** the Dockerfile template is read
- **THEN** the `FROM` line is `FROM ghcr.io/enpal/enpal-ai-kit:latest`

---

### Requirement: Dockerfile template has no additional RUN layers
Below the `FROM` line, the Dockerfile template SHALL contain only the patcher boundary comment and no additional `RUN` install instructions. All tools including enpalspec are already baked into the base image.

#### Scenario: No manual installs in template
- **WHEN** the Dockerfile template is read
- **THEN** there are no `RUN npm install` or `RUN apt-get` instructions above the patcher boundary comment

#### Scenario: Base image can be pulled without auth
- **WHEN** `docker build` runs using the stamped Dockerfile
- **THEN** the `FROM ghcr.io/enpal/enpal-ai-kit:latest` pull succeeds without any Docker login or token

---

### Requirement: devcontainer.json uses `vscode` as remote user
The `enpal-ai-kit` `devcontainer.json` template SHALL set `"remoteUser": "vscode"` to match the MCR base image's default user (`mcr.microsoft.com/devcontainers/base:ubuntu-24.04` pre-creates the `vscode` user).

#### Scenario: Remote user is vscode
- **WHEN** the `devcontainer.json` template is read
- **THEN** `"remoteUser"` is `"vscode"`

---

### Requirement: devcontainer.json mounts `~/.claude` as a named volume
The `devcontainer.json` template SHALL mount a named Docker volume to `/home/vscode/.claude` so that Claude Code configuration and credentials persist across container rebuilds.

#### Scenario: Named volume mount present
- **WHEN** the `devcontainer.json` template is read
- **THEN** `mounts` includes an entry that maps a named volume to `/home/vscode/.claude`

---

### Requirement: devcontainer.json grants NET_ADMIN and NET_RAW capabilities
The `devcontainer.json` template SHALL include `--cap-add=NET_ADMIN` and `--cap-add=NET_RAW` in `runArgs` to enable Claude Code's network sandboxing firewall.

#### Scenario: Network capabilities present
- **WHEN** the `devcontainer.json` template is read
- **THEN** `runArgs` contains both `"--cap-add=NET_ADMIN"` and `"--cap-add=NET_RAW"`

---

### Requirement: devcontainer.json includes Claude Code VS Code extension
The `devcontainer.json` template SHALL list `anthropic.claude-code` in `customizations.vscode.extensions` so VS Code installs the Claude Code extension automatically when the container starts.

#### Scenario: Claude Code extension listed
- **WHEN** the `devcontainer.json` template is read
- **THEN** `customizations.vscode.extensions` contains `"anthropic.claude-code"`
