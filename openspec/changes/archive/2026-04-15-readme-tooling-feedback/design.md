## Context

`enpaldev` stamps canonical devcontainer templates into brownfield projects. Three isolated gaps were surfaced: no README, no Claude permission for `enpalspec`, and a hidden `--network` option that users only discover by reading (non-existent) docs. All three fixes are low-risk and independent of each other.

## Goals / Non-Goals

**Goals:**
- Add a minimal `README.md` at repo root (install, usage, options)
- Grant Claude agents permission to run `enpalspec *` without per-command prompts
- Surface the `--network` option interactively when Docker Compose is detected — the scenario where a shared network is most commonly needed

**Non-Goals:**
- Interactive network prompt for non-Compose projects (too much noise for no benefit)
- Versioned README or contribution guide
- User-level Claude settings changes (project-level `settings.json` is sufficient)

## Decisions

### 1. Interactive prompt only when Compose is detected

The `--network` flag is optional and most projects don't need it. Prompting every user would be noise. Compose detection is the natural gate — if you have a `docker-compose.yml`, you're likely to have a named network.

**Implementation**: after `analyzeProject()`, if `analysis.compose` is true and `args.network` is not already set, call `@clack/prompts` `text()`. If the user leaves it blank (or cancels), `networkName` stays `undefined` and no network entry is injected.

**Flag takes precedence**: if `--network` was passed on the CLI, skip the prompt entirely. This preserves non-interactive / scripted usage.

**Alternative considered**: always prompt, regardless of Compose. Rejected — adds friction to every run for a rarely-needed option.

### 2. `@clack/prompts` `text()` for the network prompt

The init command already uses `@clack/prompts` throughout (`intro`, `confirm`, `spinner`, etc.). No new dependency; consistent UX.

### 3. Claude settings at project level

`.claude/settings.json` is checked into the repo and applies to all devs automatically. User-level settings require per-machine setup. Project-level is the right scope for a project tool like `enpalspec`.

### 4. README at repo root

Standard location. No sub-directory (`docs/`) needed — this is the single entry-point doc.

## Risks / Trade-offs

- **Prompt position in flow**: the network prompt should appear after stack detection but before the overwrite confirmation, so the user sees the full picture before confirming. → Mitigation: insert the prompt immediately after `analysis.compose` check, before `existingDevcontainerJson` check.
- **`args` mutation in citty**: citty's `args` object may be read-only. → Mitigation: store the resolved network in a local `let networkName: string | undefined = args.network` variable rather than mutating `args`.
