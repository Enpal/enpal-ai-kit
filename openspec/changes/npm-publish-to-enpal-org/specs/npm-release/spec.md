## ADDED Requirements

### Requirement: Package published under @enpal org scope
The package SHALL be named `@enpal/enpal-ai-kit` in `package.json`. The `bin` entry SHALL remain `enpal-ai-kit` so the user-facing CLI command is unchanged. Publishing SHALL use `--access public` (explicit, because scoped packages default to restricted).

#### Scenario: Package name is scoped
- **WHEN** `package.json` is read
- **THEN** `name` field is `@enpal/enpal-ai-kit` and `bin` field maps `enpal-ai-kit` to `./dist/index.cjs`

#### Scenario: Package is publicly accessible on npmjs
- **WHEN** the release workflow publishes successfully
- **THEN** `npm view @enpal/enpal-ai-kit` returns package metadata and `npx @enpal/enpal-ai-kit` installs and runs the CLI

---

### Requirement: Changesets version management
The repository SHALL include a `.changeset/config.json` configured for the `@enpal/enpal-ai-kit` package with `"access": "public"` and `"createGithubReleases": true`. Developers SHALL add changeset files when introducing notable changes.

#### Scenario: Changeset config is present and correct
- **WHEN** `.changeset/config.json` is read
- **THEN** it contains `"access": "public"`, `"changelog": "@changesets/cli/changelog"`, and `"createGithubReleases": true`

#### Scenario: Version PR is opened by CI
- **WHEN** a commit is pushed to `main` and `.changeset/*.md` files are present
- **THEN** `changesets/action@v1` opens or updates a PR titled "chore(release): version packages" that bumps `package.json` version and updates `CHANGELOG.md`

---

### Requirement: release.yml GitHub Actions workflow
The repository SHALL include `.github/workflows/release.yml` that triggers on push to `main`. It SHALL run on Node 24 and use the `changesets/action@v1` action to manage version PRs and trigger publishing.

#### Scenario: Workflow file exists with correct trigger
- **WHEN** `.github/workflows/release.yml` is read
- **THEN** it has `on: push: branches: [main]` and runs on `ubuntu-latest` with Node 24

#### Scenario: Workflow has correct permissions
- **WHEN** `.github/workflows/release.yml` is read
- **THEN** it declares `contents: write`, `pull-requests: write`, and `id-token: write` permissions

#### Scenario: Publish step is guarded to canonical repo only
- **WHEN** the workflow runs in a fork
- **THEN** the publish step is skipped due to `if: github.repository == 'enpal/enpal-ai-kit'`

---

### Requirement: npm OIDC trusted publishing (no NPM_TOKEN)
The release workflow SHALL authenticate to npmjs.com using OIDC via `setup-node` with `registry-url: 'https://registry.npmjs.org'` and the `id-token: write` GitHub permission. No `NPM_TOKEN` secret SHALL be required in the workflow.

#### Scenario: No NPM_TOKEN in workflow file
- **WHEN** `.github/workflows/release.yml` is read
- **THEN** there is no reference to `NPM_TOKEN` or `NODE_AUTH_TOKEN` as a secret

#### Scenario: OIDC publish succeeds from canonical repo
- **WHEN** a version PR is merged to `main` in `enpal/enpal-ai-kit`
- **THEN** the release workflow publishes `@enpal/enpal-ai-kit` to npmjs without a stored token

---

### Requirement: release:ci npm script
`package.json` SHALL include a `release:ci` script: `pnpm build && changeset publish --access public`. This script SHALL be the entry point for the publish step in `release.yml`.

#### Scenario: release:ci script is present
- **WHEN** `package.json` is read
- **THEN** `scripts.release:ci` equals `"pnpm build && changeset publish --access public"`

---

### Requirement: Node 24 in CI
`.github/workflows/ci.yml` SHALL use Node 24 (upgraded from Node 20) to ensure a consistent environment between CI and the release workflow.

#### Scenario: ci.yml uses Node 24
- **WHEN** `.github/workflows/ci.yml` is read
- **THEN** the `node-version` is `"24"`
