# Spec: Claude enpalspec Permission

## Requirement: Claude agents may run enpalspec commands without prompting
The project-level `.claude/settings.json` SHALL include `"Bash(enpalspec *)"` in its `permissions.allow` array so that Claude agents can invoke any `enpalspec` subcommand without requiring per-command user approval.

### Scenario: enpalspec permission is in allow list
- **WHEN** a developer opens the project in a Claude Code devcontainer
- **THEN** `.claude/settings.json` contains `"Bash(enpalspec *)"` in the `permissions.allow` array and Claude agents can run `enpalspec` commands without prompting
