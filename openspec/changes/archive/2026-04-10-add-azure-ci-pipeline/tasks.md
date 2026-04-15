## 1. Repository Housekeeping

- [x] 1.1 Add `test-results/` to `.gitignore`

## 2. Pipeline File

- [x] 2.1 Create `azure-pipelines.yml` at repo root with `trigger` and `pr` blocks targeting `main`
- [x] 2.2 Add `NodeTool@0` step with `versionSpec: 20.x`
- [x] 2.3 Add `corepack enable` script step
- [x] 2.4 Add `pnpm install --frozen-lockfile` script step
- [x] 2.5 Add `pnpm --filter enpaldev build` script step
- [x] 2.6 Add `pnpm --filter enpaldev test -- --reporter=default --reporter=junit --outputFile=../../test-results/junit.xml` script step
- [x] 2.7 Add `PublishTestResults@2` task with `condition: always()` pointing at `test-results/junit.xml`

## 3. Verification

- [x] 3.1 Confirm `azure-pipelines.yml` is valid YAML (no syntax errors)
- [x] 3.2 Confirm `test-results/` appears in `.gitignore`
