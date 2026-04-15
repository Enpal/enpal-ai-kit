# Domain Index

Navigation map for all domain documentation in this project.

---

- [Domain: Init Command](domain-init-command.md) — Orchestrates the full `enpaldev init` flow: stack analysis, user confirmation, template stamping, patch application, and file writing.
- [Domain: Patcher](domain-patcher.md) — Pure string-transformation functions that apply stack-specific patches to Dockerfile and devcontainer.json content.
- [Domain: Analyzer](domain-analyzer.md) — Pure filesystem-read functions that detect the project's tech stack (.NET, Node.js, Docker Compose) and return structured version information.
