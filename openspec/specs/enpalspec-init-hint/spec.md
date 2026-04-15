# Spec: enpalspec Init Hint

## Requirement: Show enpalspec next-steps note after init
After writing devcontainer files, the init command SHALL display a `note()` box titled "Next steps" informing the user that the devcontainer includes enpalspec and instructing them to run `enpalspec init` inside the container.

### Scenario: Note is always shown
- **WHEN** init completes successfully
- **THEN** a bordered note box titled "Next steps" is displayed with the enpalspec init instruction

### Scenario: Note appears before the closing outro
- **WHEN** init completes successfully
- **THEN** the "Next steps" note is displayed before the `outro()` success banner
