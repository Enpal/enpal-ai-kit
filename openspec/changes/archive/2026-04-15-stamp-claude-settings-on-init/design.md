D## Context

`enpaldev init` currently stamps three files into a project: `.devcontainer/devcontainer.json`, `.devcontainer/Dockerfile`, and `.devcontainer/.zshrc`. The devcontainer mounts a persistent volume at `/home/vscode/.claude` and sets `CLAUDE_CONFIG_DIR`, so Claude Code is available and configured at the user layer — but no project-layer permissions are set. Developers are prompted on every Claude Code session to approve routine commands like `npm run` or `dotnet test`.

The exploration established that `.claude/settings.json` should be version-controlled project policy, with a fixed baseline that does not branch on detected stack.

## Goals / Non-Goals

**Goals:**
- Stamp `.claude/settings.json` at the project root during `enpaldev init`
- Fixed allow/deny baseline: same content regardless of detected stack
- Silent skip when the file already exists (idempotent, non-destructive)
- Show the new file in the init success banner

**Non-Goals:**
- Stack-aware permission expansion (e.g., adding Java or Python rules conditionally)
- Overwrite prompt or merge logic for existing `.claude/settings.json`
- Auto-adding `.claude/settings.local.json` to `.gitignore`
- User-level (`~/.claude/settings.json`) config management

## Decisions

**Builder function, not a static template**

`buildClaudeSettings() → string` is a pure TypeScript function in `src/builders/claude-settings.ts`, not a static JSON file in `templates/`. Rationale: the file content is derived (not copied verbatim), and a builder keeps the allow/deny arrays as first-class values that can be read and tested directly. A static template would require a separate parsing step to verify content in tests.

Alternative considered: static `.json` template copied via tsup `publicDir` (consistent with devcontainer templates). Rejected because the settings have no stack variants and no interpolation — a builder is simpler and more testable.

**New `src/builders/` layer**

The builder lives in `src/builders/` (not `src/patcher/`). Patchers take a string input and transform it; builders generate content from scratch. Keeping them separate preserves the layer semantics.

**Silent skip, no overwrite prompt**

If `.claude/settings.json` already exists, the init command skips writing it without warning. Rationale: the file is committed project policy; a developer who has customized it should not be interrupted. This differs from devcontainer files (which do prompt on overwrite) because devcontainer files are infrastructure and more likely to need upgrading; settings are policy and more likely to be intentionally customized.

**`disableBypassPermissionsMode: "disable"`**

The exploration decided to include this to prevent the `--dangerously-skip-permissions` flag from overriding the deny rules. This is a security posture choice, not a default.

## Risks / Trade-offs

- **Silent skip means stale rules**: Projects initialized before this change won't get the settings file automatically on re-init. → Mitigation: document that users can run `enpaldev init` fresh in a new directory, or copy the settings manually. Out of scope for this change.

- **Fixed dotnet rules in non-dotnet projects**: `dotnet build/test/run` are always allowed even in JS-only projects. → Accepted trade-off from exploration: simpler than conditional logic; dotnet rules do nothing in the absence of dotnet.

- **Project deny rules may conflict with user preferences**: A developer who relies on `az` in Claude sessions will find it blocked. → The deny list reflects intentional policy; users can edit `.claude/settings.json` if needed.

## Open Questions

- Should `.claude/settings.local.json` be added to `.gitignore` automatically? (Out of scope per exploration — deferred.)
