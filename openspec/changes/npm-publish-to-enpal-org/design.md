## Context

`enpal-ai-kit` is a Layer 0 devcontainer bootstrapper CLI (TypeScript, built with tsup to CJS targeting Node 18). It is currently unpublished — the package name is unscoped (`enpal-ai-kit`), there is no changesets setup, and `ci.yml` only builds and tests. The reference implementation `@enpal/enpalspec` already uses changesets + GitHub Actions OIDC trusted publishing; this change mirrors that pattern exactly.

One-time manual prerequisite: after the first `npm publish --access public` or after npm creates the package page, a trusted publisher entry must be added on npmjs.com (package Settings → Trusted Publishers) pointing to `enpal/enpal-ai-kit` + workflow `release.yml`.

## Goals / Non-Goals

**Goals:**
- Publish `@enpal/enpal-ai-kit` to npmjs.com under the `@enpal` org, enabling `npx @enpal/enpal-ai-kit`
- Automate versioning and release via changesets + `changesets/action@v1`
- Use npm OIDC trusted publishing (no `NPM_TOKEN` secret to manage)
- Mirror the enpalspec release pattern for team familiarity

**Non-Goals:**
- Changes to CLI runtime behaviour, commands, templates, or analyzers/patchers
- Automated first publish (bootstrapping npmjs package page is a one-time manual step)
- Multi-package monorepo changesets setup (single package only)
- Pre-release / dist-tag flows (can be added later)

## Decisions

### Scoped package name: `@enpal/enpal-ai-kit`

Matches `@enpal/enpalspec` convention. The `@enpal` namespace is org-controlled on npmjs, preventing name squatting. Binary name stays `enpal-ai-kit` — the bin entry is independent of package scope, so `npx @enpal/enpal-ai-kit` installs it and users run `enpal-ai-kit`.

**Alternative considered:** Publish as unscoped `enpal-ai-kit`. Rejected: no org namespace protection, name could be claimed by third parties.

### npm OIDC trusted publishing (no `NPM_TOKEN`)

`setup-node` with `registry-url: 'https://registry.npmjs.org'` + `id-token: write` permission is sufficient for OIDC. No secret to store or rotate. Provenance attestation is included automatically.

**Requires Node 24:** npm 11.5.1+ is needed for OIDC; Node 20's bundled npm is too old. Since `tsup target: "node18"` governs the compiled output's runtime — not the build Node version — bumping the build environment to Node 24 is safe.

**Alternative considered:** Classic `NPM_TOKEN` secret. Rejected: token rotation overhead; no provenance; enpalspec already proved OIDC works.

### Changesets for version management

Mirrors enpalspec. The `changesets/action@v1` workflow opens a "chore(release): version packages" PR on every push to `main` when changeset files are present. Merging that PR triggers `pnpm run release:ci` (`pnpm build && changeset publish --access public`), which bumps `package.json`, generates `CHANGELOG.md`, publishes to npmjs, and creates a git tag.

**Alternative considered:** Manual `pnpm version` + tag push. Rejected: fully manual, no auto-CHANGELOG, no PR review step for version bumps.

### Separate `release.yml` workflow

Release concerns (OIDC, publish, git tag creation) should not be mixed with CI concerns (build + test). The release workflow uses `concurrency: cancel-in-progress: false` to prevent interrupted publishes; CI does not need that constraint.

**Alternative considered:** Add a publish job to `ci.yml`. Rejected: mixes concerns, harder to audit permissions.

### Node 24 everywhere (both `ci.yml` and `release.yml`)

Consistent environment across CI and release. No benefit to keeping CI on Node 20 — the tsup output targets Node 18 regardless of the build host.

### `--access public` on `changeset publish`

Scoped npm packages default to `restricted` (private). Must be explicit. Set via `.changeset/config.json` (`"access": "public"`) rather than as a CLI flag so it is version-controlled and visible.

### Repository guard

`if: github.repository == 'enpal/enpal-ai-kit'` on the publish step prevents accidental publishes from forks. Identical guard used in enpalspec.

## Risks / Trade-offs

- **One-time npmjs manual setup** → Document in spec and PR description; cannot be automated. Must be done before the first release workflow merge publishes.
- **OIDC trusted publisher misconfiguration** → If the workflow name in npmjs Trusted Publishers doesn't match (`release.yml`), publish will fail with a 403. Mitigation: double-check npmjs settings against the workflow filename.
- **Changesets commit accumulation** → If no changesets are added between merges, the version PR stays open indefinitely. Mitigation: team convention to add a changeset file with every meaningful PR (same as enpalspec).
- **`pnpm build` in `release:ci`** → Ensures the published `dist/` is always a fresh build from the release commit. Small overhead, eliminates stale-artifact risk.

## Open Questions

<!-- None: all decisions were settled during exploration. -->
