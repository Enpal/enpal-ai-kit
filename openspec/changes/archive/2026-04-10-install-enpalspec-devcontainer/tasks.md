## 1. Base Dockerfile Template

- [x] 1.1 Add `USER root` / `RUN` / `USER vscode` block to `packages/cli/templates/Dockerfile`
      installing Node.js 22 (via NodeSource `setup_22.x`) and
      `npm install -g https://github.com/Enpal/enpalspec` in a single RUN layer,
      placed between the "base layer" comment and the patch zone boundary

## 2. Patcher Fallback Update

- [x] 2.1 Update `extractNodeMajor` fallback in `packages/cli/src/patcher/dockerfile.ts`
      from `"20"` → `"22"` (line 20)
- [x] 2.2 Update `nodeBlock` fallback in `packages/cli/src/patcher/dockerfile.ts`
      from `"20"` → `"22"` (line 24)

## 3. Tests

- [x] 3.1 Update `dockerfile.test.ts` assertions that expect `setup_20.x` in the fallback
      case (unknown version / unparseable version string) to expect `setup_22.x`
- [x] 3.2 Add or verify a test that confirms a known version (e.g. `"20.11.0"`) still
      produces `setup_20.x` (i.e. the explicit version is unaffected by the fallback change)
- [x] 3.3 Run `pnpm --filter enpaldev test` and confirm all tests pass
