## Context

`enpaldev init` currently ends with a success `outro()` listing the files written. The Dockerfile template (recently updated) installs enpalspec via npm, making it available inside every bootstrapped devcontainer. Users have no indication of this or how to proceed with enpalspec after the container is built.

## Goals / Non-Goals

**Goals:**
- Surface the `enpalspec init` next step immediately after `enpaldev init` completes.
- Keep the message unconditional — enpalspec is always present in the devcontainer.

**Non-Goals:**
- Detecting whether enpalspec has already been initialised (would require running inside the container).
- Merging this hint with the CLAUDE.md `log.warn` — different semantics, keep separate.
- Any changes to the devcontainer template or enpalspec itself.

## Decisions

**Use `note()` over `log.info()` or expanding `outro()`**
`note()` renders a bordered box with a title — visually distinct and scannable for "what to do next" content. `log.info()` is a plain line with less visual weight. Expanding `outro()` clutters the closing line. `note()` is already imported.

**Unconditional — always shown**
No filesystem check is possible from outside the container. Showing it every time is low-noise since `enpaldev init` is not run frequently.

**Placement: after CLAUDE.md check, before `outro()`**
Maintains the pattern established by the CLAUDE.md warning: advisory content comes before the closing `outro()`.

## Risks / Trade-offs

- [Repetition] Users who have already run `enpalspec init` see the hint on re-init → Acceptable: init is infrequent and the message is one box.
