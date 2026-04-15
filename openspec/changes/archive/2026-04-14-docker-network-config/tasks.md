## 1. Patcher

- [x] 1.1 Remove `opts.compose` gate — return content unchanged when `opts.networkName` is `undefined`
- [x] 1.2 Remove `networkName ?? "enpaldev-shared"` fallback; use `opts.networkName` directly
- [x] 1.3 Rewrite `devcontainer.test.ts`: default (no networkName, compose=true) asserts no `--network=` entry; explicit networkName tests remain

## 2. CLI Init Command

- [x] 2.1 Add `--network` / `-n` string arg to `initCommand` args definition
- [x] 2.2 Pass `args.network` (may be undefined) as `networkName` to `patchDevcontainer`; remove hard-coded `"enpaldev-shared"`
- [x] 2.3 Update stack note: append `• Docker network: <name>` to `detectedParts` when `args.network` is provided
- [x] 2.4 Change compose detection note from `"Docker Compose (network patch)"` to `"Docker Compose"`

## 3. Spec Update

- [x] 3.1 Archive updated `named-compose-network` spec into `openspec/specs/named-compose-network/spec.md` (replace existing content with the new requirements from this change's delta spec)
