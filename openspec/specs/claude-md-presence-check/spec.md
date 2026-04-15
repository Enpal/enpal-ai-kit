## Capability: CLAUDE.md Presence Check

### Requirement: Warn when CLAUDE.md is absent after init
After writing devcontainer files, the init command SHALL check whether `CLAUDE.md` exists in the project root and emit a `log.warn` if it is absent.

#### Scenario: CLAUDE.md is missing
- **WHEN** init completes writing `.devcontainer/` files and `CLAUDE.md` does not exist in the project root
- **THEN** a warning is displayed telling the user to create `CLAUDE.md` with references to their architecture docs

#### Scenario: CLAUDE.md is present
- **WHEN** init completes writing `.devcontainer/` files and `CLAUDE.md` exists in the project root
- **THEN** no warning is displayed

#### Scenario: Check is case-sensitive
- **WHEN** only a lowercase `claude.md` variant exists
- **THEN** the warning is still displayed (only `CLAUDE.md` is recognised)
