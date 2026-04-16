## Why

`enpal-ai-kit` is not yet published to npmjs.com, so users cannot run it via `npx`. Publishing under the `@enpal` org scope establishes org-controlled ownership and enables the standard `npx @enpal/enpal-ai-kit` invocation that matches how the rest of the enpal toolchain (e.g. `@enpal/enpalspec`) is distributed.

## What Changes

- Rename package from `enpal-ai-kit` to `@enpal/enpal-ai-kit` in `package.json` (binary name stays `enpal-ai-kit`)
- Add changesets for PR-based version management and automatic `CHANGELOG.md` generation
- Add `release.yml` GitHub Actions workflow: changesets opens version PRs on push to `main`; merging the version PR triggers a publish to npmjs via OIDC trusted publishing (no `NPM_TOKEN` needed)
- Add `release:ci` script: `pnpm build && changeset publish --access public`
- Bump Node to 24 in both `ci.yml` and `release.yml` (npm 11.5.1+ required for OIDC provenance)
- Add repository guard (`if: github.repository == 'enpal/enpal-ai-kit'`) to prevent accidental publish from forks
- Document one-time manual step: add trusted publisher on npmjs.com

## Capabilities

### New Capabilities

- `npm-release`: Automated release pipeline — changesets version PR flow, `release.yml` workflow, OIDC publishing to npmjs under `@enpal/enpal-ai-kit`

### Modified Capabilities

<!-- None — no existing spec-level behavior changes -->

## Impact

- **`package.json`**: `name`, `version` script additions (`release:ci`), no runtime dep changes
- **`.changeset/config.json`**: new file; governs changelog format, access (`public`), and git tag creation
- **`.github/workflows/release.yml`**: new workflow; requires `contents: write`, `pull-requests: write`, `id-token: write` permissions
- **`.github/workflows/ci.yml`**: Node version bumped from 20 → 24
- **npmjs.com**: one-time manual trusted-publisher registration (documented in spec, not automated)
- No changes to CLI runtime behaviour, templates, or analyzers/patchers
