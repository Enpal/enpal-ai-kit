## 1. Implementation

- [x] 1.1 Add `existsSync(join(cwd, "CLAUDE.md"))` check in `src/commands/init.ts` after devcontainer files are written
- [x] 1.2 Emit `log.warn` with advisory message when check fails

## 2. Tests

- [x] 2.1 Create `src/commands/init.claudemd.test.ts` with mocked dependencies
- [x] 2.2 Assert `log.warn` is called when `CLAUDE.md` is absent
- [x] 2.3 Assert `log.warn` is not called when `CLAUDE.md` is present
