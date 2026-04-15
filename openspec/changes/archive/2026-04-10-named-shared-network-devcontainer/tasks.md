## 1. Update Patcher

- [x] 1.1 Change `patchDevcontainer` signature: add optional `networkName?: string` to opts (default `"enpaldev-shared"`)
- [x] 1.2 Replace `--network=host` injection with `--network=<networkName>` injection
- [x] 1.3 Update idempotency guard from `runArgs.includes("--network=host")` to `runArgs.some(a => a.startsWith("--network="))`

## 2. Update Tests

- [x] 2.1 Update existing `compose: true` test — expect `--network=enpaldev-shared`, not `--network=host`
- [x] 2.2 Add test: `compose: true` with explicit `networkName` produces correct `--network=<name>` entry
- [x] 2.3 Add test: idempotency — re-patching already-patched output produces exactly one `--network=` entry
- [x] 2.4 Add test: input with existing `--network=custom-net` in `runArgs` is not double-injected

## 3. Update Init Command

- [x] 3.1 Pass `networkName: "enpaldev-shared"` when calling `patchDevcontainer` in `commands/init.ts`

## 4. Verify

- [x] 4.1 Run `pnpm --filter enpaldev test` — all tests pass
- [x] 4.2 Build with `pnpm --filter enpaldev build` — no TypeScript errors
