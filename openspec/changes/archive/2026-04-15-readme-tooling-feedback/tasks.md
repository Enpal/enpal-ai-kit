## 1. Claude Settings Permission

- [x] 1.1 Add `"Bash(enpalspec *)"` to the `permissions.allow` array in `.claude/settings.json`

## 2. README

- [x] 2.1 Create `README.md` at repo root with: one-liner description, install section (`npx` and global), usage section (`enpaldev init [--network <name>]`), what-gets-generated section, stack detection table, and `--network` option description

## 3. Interactive Network Prompt

- [x] 3.1 In `src/commands/init.ts`, introduce a `let networkName: string | undefined = args.network` variable to decouple resolved network from raw args
- [x] 3.2 After `analyzeProject()` and before the overwrite check, add: if `analysis.compose` is true and `args.network` is not set, prompt with `text()` from `@clack/prompts`; if the user enters a non-blank value, assign it to `networkName`
- [x] 3.3 Update the `detectedParts` note to use `networkName` (instead of `args.network`) for the `• Docker network:` line
- [x] 3.4 Update the `patchDevcontainer` call to pass `networkName` (instead of `args.network`)

## 4. Tests

- [x] 4.1 Add unit test to `init.test.ts` (or equivalent) covering: Compose detected + blank prompt → no network in output
- [x] 4.2 Add unit test covering: Compose detected + user enters name → network injected
- [x] 4.3 Add unit test covering: Compose detected + `--network` flag set → prompt skipped, flag value used
- [x] 4.4 Verify existing `configurable-network` patcher tests still pass (`pnpm --filter enpaldev test`)

## 5. Spec Cleanup

- [ ] 5.1 Archive delta specs into `openspec/specs/` master copies (via `/enpalspec:archive` at end of change)
