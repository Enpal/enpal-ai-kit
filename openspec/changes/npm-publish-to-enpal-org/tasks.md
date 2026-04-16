## 1. Package Identity

- [x] 1.1 Rename `name` in `package.json` from `"enpal-ai-kit"` to `"@enpal/enpal-ai-kit"`
- [x] 1.2 Add `"release:ci": "pnpm build && changeset publish --access public"` to `scripts` in `package.json`

## 2. Changesets Setup

- [x] 2.1 Install `@changesets/cli` as a dev dependency (`pnpm add -D @changesets/cli`)
- [x] 2.2 Create `.changeset/config.json` with `"access": "public"`, `"changelog": "@changesets/cli/changelog"`, `"createGithubReleases": true`, and `"packages": ["packages/cli"]` (or `.`)
- [x] 2.3 Add an initial `.changeset/<slug>.md` file (minor bump) describing the first release to npmjs

## 3. Update CI to Node 24

- [x] 3.1 Change `node-version` in `.github/workflows/ci.yml` from `20` to `24`

## 4. Release Workflow

- [x] 4.1 Create `.github/workflows/release.yml` with `on: push: branches: [main]`, Node 24, `changesets/action@v1`, `id-token: write` permission, and repository guard `if: github.repository == 'enpal/enpal-ai-kit'` on the publish step
- [x] 4.2 Set `concurrency: group: release, cancel-in-progress: false` on the release workflow

## 5. Manual Setup (one-time, out-of-band)

- [ ] 5.1 First publish: locally run `npm publish --access public` (with npmjs auth) to register the package page on npmjs.com at `@enpal/enpal-ai-kit`
- [ ] 5.2 Add Trusted Publisher on npmjs.com: package Settings → Trusted Publishers → add `enpal/enpal-ai-kit` repository + workflow `release.yml`

## 6. Verification

- [x] 6.1 Run `pnpm build && pnpm test` — confirm no regressions from package rename
- [ ] 6.2 Confirm `npx @enpal/enpal-ai-kit --version` works after first publish
- [ ] 6.3 Push a test changeset to `main` and verify `release.yml` opens a version PR
