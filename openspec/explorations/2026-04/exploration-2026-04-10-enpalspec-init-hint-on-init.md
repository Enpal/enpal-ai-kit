# Exploration: enpalspec init hint on init

**Date:** 2026-04-10
**Topic:** enpalspec-init-hint-on-init
**Status:** In progress

## Context

After `enpaldev init` writes devcontainer files, inform the user that the devcontainer
includes enpalspec and guide them to run `enpalspec init` inside the container to set it up.

---

## Rounds

**Round 1**

User wants a "next steps" message informing that enpalspec is in the devcontainer and
how to initialise it. Explored placement and styling options A/B/C. User chose B.

Brief discussion of whether to unify with the CLAUDE.md `log.warn` — decided to keep them separate.

---

## Insights & Decisions

- **Use `note()` with title "Next steps"** — renders as a bordered box, already imported, good visual weight for guidance content.
- **Always shown** — unconditional; enpalspec is always in the devcontainer.
- **Placement** — after CLAUDE.md check, before `outro()`.
- **Keep CLAUDE.md `log.warn` separate** — different semantics (warning vs. guidance); unify later if needed.
- **Message** — "The devcontainer includes enpalspec. Run `enpalspec init` inside the container to set up your project workflow."

## Open Questions

None — all resolved.
