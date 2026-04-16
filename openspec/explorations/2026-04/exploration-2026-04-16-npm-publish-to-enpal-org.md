# Exploration: npm publish to @enpal org

**Date:** 2026-04-16
**Linked change:** none

## Context

The `enpal-ai-kit` CLI needs to be published to npmjs.com under the `@enpal` organisation so users can run it via `npx @enpal/enpal-ai-kit`. The reference implementation is `enpalspec`, which uses npm OIDC trusted publishing (no token) + changesets for version management. We need to decide on package scope, versioning strategy, and workflow shape before implementing.

## Observations

### Current state

```
package.json
  name:    "enpal-ai-kit"          ← unscoped, not yet on npmjs
  version: "0.1.0"
  bin:     { "enpal-ai-kit": "./dist/index.cjs" }

.github/workflows/
  ci.yml          ← build + test only, no publish step
  image-build.yml ← GHCR base image, unrelated

No .changeset/ directory — versioning not yet set up
```

### enpalspec release pattern (reference)

```
Workflow: release-prepare.yml
  trigger: push to main
  permissions: contents: write, pull-requests: write, id-token: write
  Node: 24 (npm 11.5.1+ required for OIDC)

Flow:
  changesets/action@v1
    → if version files changed: opens "chore(release): version packages" PR
    → if version PR merged: runs `pnpm run release:ci` (publishes to npmjs)

Auth: npm OIDC trusted publishing
  - No NPM_TOKEN secret needed
  - npmjs.com: package settings → "Trusted Publishers" → add GitHub repo + workflow
```

### OIDC trusted publishing — what's needed

1. **npmjs side** (one-time, manual): Log into npmjs.com → package page (or create it first with `npm publish --access public` locally) → Settings → Granular Access Tokens / Trusted Publishers → add `enpal/enpal-ai-kit`, workflow `release.yml`
2. **GitHub side**: `id-token: write` permission + `registry-url: 'https://registry.npmjs.org'` in `setup-node` (no `NODE_AUTH_TOKEN` env var)
3. **Node 24**: npm 11.5.1+ is required; Node 20's bundled npm is too old for OIDC provenance

### Package scope considerations

| | `enpal-ai-kit` (unscoped) | `@enpal/enpal-ai-kit` (scoped) |
|---|---|---|
| npx invocation | `npx enpal-ai-kit` | `npx @enpal/enpal-ai-kit` |
| Ownership signal | None | Clearly org-owned |
| Conflict risk | Name squatting possible | Namespace is org-controlled |
| publish access | Any npmjs account | Only @enpal org members |
| `--access public` needed | No (default public) | Yes (scoped default is restricted) |

### Version tagging

Changesets generates git tags (e.g. `enpal-ai-kit@0.2.0`) when the version PR merges and `createGithubReleases: true` is set. No extra tagging step needed.

### `release:ci` script shape

```json
"release:ci": "pnpm build && changeset publish"
```

`changeset publish` reads `.changeset/` entries, bumps `package.json`, updates `CHANGELOG.md`, publishes to npmjs, and creates git tags.

---

## Rounds

## Round 1 — Package identity

### Q1.1 — Scoped or unscoped package name?

Publishing as `@enpal/enpal-ai-kit` (scoped) vs `enpal-ai-kit` (unscoped). Scoped clearly signals org ownership and prevents name squatting; unscoped is shorter to type.

- [x] `@enpal/enpal-ai-kit` ← recommended: consistent with enpalspec (`@enpal/enpalspec`), org-controlled namespace, cleaner for future packages
- [ ] `enpal-ai-kit` (unscoped) — shorter `npx enpal-ai-kit` invocation, but no org namespace protection

> **Your answer / freetext:**
>

### Q1.2 — Binary name after scope change

If we go scoped, the `bin` entry in package.json and the user-facing command can stay `enpal-ai-kit` (the binary name is independent of package scope). Worth keeping it short.

- [x] Keep binary as `enpal-ai-kit` ← recommended: `npx @enpal/enpal-ai-kit` installs it, then users run `enpal-ai-kit`
- [ ] Rename binary to `eai` — shorter alias, but less discoverable

> **Your answer / freetext:**
>

## Round 2 — Versioning strategy

### Q2.1 — Version management approach

How should version bumps and changelogs be managed?

- [x] Changesets (mirror enpalspec) ← recommended: PR-based workflow, auto CHANGELOG, integrates with the OIDC publish action; team already familiar with it from enpalspec
- [ ] Manual version bumps — `pnpm version patch/minor/major` + push tag; simpler but fully manual
- [ ] semantic-release — fully automated from commit messages; more powerful but more config overhead

> **Your answer / freetext:**
>

### Q2.2 — Initial published version

The package is currently at `0.1.0`. What version should the first npm publish be?

- [x] `0.1.0` as-is ← recommended: reflects current maturity; changesets will increment from here
- [ ] `1.0.0` — signals stable API, but the tool is still early

> **Your answer / freetext:**
>

## Round 3 — Workflow design

### Q3.1 — Merge release workflow into existing CI or keep separate?

The enpalspec approach keeps release as a separate workflow (`release-prepare.yml`). We could also add a publish job to the existing `ci.yml`.

- [x] Separate `release.yml` workflow ← recommended: clean separation of concerns, mirrors enpalspec, release concurrency control doesn't interfere with CI runs
- [ ] Add publish job to `ci.yml` — fewer files, but mixes test and release concerns

> **Your answer / freetext:**
>

### Q3.2 — Node version for the release workflow

The enpalspec reference uses Node 24 for npm OIDC support (npm 11.5.1+). CI currently uses Node 20.

- [x] Node 24 in release workflow only ← recommended: CI can stay on 20 (tests target Node 18 runtime anyway); release needs 24 for OIDC npm
- [ ] Bump CI to Node 24 too — consistent, but CI tests are about the built CJS output, not the npm version

> **Your answer / freetext:**
>

## Insights & Decisions

_Decision:_ Rename package to `@enpal/enpal-ai-kit` (scoped) — _Reason:_ Matches enpalspec naming convention, org-controlled namespace, prevents name squatting; binary name stays `enpal-ai-kit` (independent of scope).

_Decision:_ Use changesets for version management — _Reason:_ Mirrors enpalspec; team familiar with the workflow; integrates cleanly with `changesets/action@v1` for PR-based versioning and auto CHANGELOG.

_Decision:_ Publish from `0.1.0` as-is — _Reason:_ Reflects current maturity; changesets will increment from there.

_Decision:_ Add separate `release.yml` workflow (not merged into `ci.yml`) — _Reason:_ Clean separation of concerns; release concurrency control (`cancel-in-progress: false`) shouldn't interfere with CI; mirrors enpalspec structure.

_Decision:_ Node 24 everywhere (both `ci.yml` and `release.yml`) — _Reason:_ `tsup target: "node18"` governs the compiled output's runtime compatibility, not the Node version running the build. Using Node 24 everywhere is simpler, consistent, and gets the latest npm in CI too. No benefit to keeping CI on an older version.

_Decision:_ Use npm OIDC trusted publishing — _Reason:_ No `NPM_TOKEN` secret to rotate; provenance attestation included automatically; requires one-time setup on npmjs.com (Trusted Publishers) and `id-token: write` permission.

_Decision:_ Add `--access public` to the `changeset publish` invocation (or `.changeset/config.json`) — _Reason:_ Scoped packages default to restricted; must be explicit to publish publicly.

_Decision:_ Add repository guard `if: github.repository == 'enpal/enpal-ai-kit'` — _Reason:_ Prevents accidental publish from forks; same guard used in enpalspec.
