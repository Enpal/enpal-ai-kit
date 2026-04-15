# Exploration: docker-network-config

**Date**: 2026-04-14
**Topic**: Make docker network a configurable parameter; default to no network in devcontainer

## Context

The enpaldev CLI stamps devcontainer templates into projects. Currently, the generated
`devcontainer.json` hard-codes a `"runArgs"` entry for a Docker network (e.g. `--network=<name>`).
Docker networks must exist before the devcontainer starts — if the network is absent, container
creation fails. The ask is to:
1. Make the network name a configurable CLI parameter
2. Default to *not* including a network in the generated config (safe default)

## Rounds

### Round 1 — Scoping and design decisions

**Q: Should compose detection still gate network injection, or should `--network` be fully independent?**
A: Fully independent — the `--network` flag is the sole gate for network injection, regardless of compose.

**Q: UX when `--network` is given — inject silently or show in "Detected stack" note?**
A: Show it in the stack note, e.g. `• Docker network: <name>`.

**Q: Patcher interface change — how should `compose` and `networkName` interact?**
A: Network is injected only when `networkName` is defined (non-undefined). `compose` no longer drives network injection. The hardcoded `"enpaldev-shared"` default at the call site is removed; `options.network` (which may be `undefined`) is passed directly.

**Q: Test strategy for `devcontainer.test.ts`?**
A: Rewrite tests. The existing "adds --network=enpaldev-shared when compose=true" tests assert the behaviour being fixed — they should flip to assert that no network is injected by default.

## Insights & Decisions

- **Default behaviour**: no `--network=` entry in `runArgs` by default. Network injection only happens when `--network <name>` is explicitly passed.
- **CLI flag**: `enpaldev init --network <name>` (alias `-n`). Type: string. Optional.
- **Patcher gate**: `networkName` being defined/undefined is the sole injection gate. `compose` no longer influences network injection.
- **Stack note**: if `--network` is provided, show `• Docker network: <name>` in the detected-stack note. If not provided, no network entry in the note.
- **Tests**: rewrite `devcontainer.test.ts` — default (no flag, compose=true) must produce no `--network=` entry; explicit `networkName` tests remain valid.
- **compose detection message**: drop "network patch" suffix. Only show `• Docker Compose` for compose detection; show network separately only when flag is given.

## Open Questions

- None — all design decisions resolved.
