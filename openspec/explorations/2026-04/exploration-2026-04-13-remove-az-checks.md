# Exploration: Remove az CLI Checks

**Date:** 2026-04-13
**Topic:** remove-az-checks
**Status:** active

## Context

The Dockerfile template no longer calls `az acr login` — the base image pull is handled
differently now. As a result the `isAzPresent()` guard in `init.ts` and related test
assertions are dead weight. Goal: remove them cleanly without leaving stale code behind.

## Current az Surface

| Location | Line(s) | What it does |
|---|---|---|
| `src/commands/init.ts` | 25–32 | `isAzPresent()` — probes `which az` |
| `src/commands/init.ts` | 44–52 | Calls `isAzPresent()`, emits `log.warn` if absent |
| `src/commands/init.claudemd.test.ts` | 9 | Comment: "az is always present — keeps the az log.warn out of these assertions" |
| `src/commands/init.test.ts` | 39 | Asserts `initializeCommand` contains `"az acr login"` |
| `src/commands/init.test.ts` | 45 | Asserts FROM line is `enpalcoresrvsglobsccr.azurecr.io/…` |
| `src/patcher/dockerfile.test.ts` | 4 | `const BASE` uses the azurecr.io FROM line |

## What to Remove

- `isAzPresent()` function and its `execSync` import (if unused after removal)
- The `if (!isAzPresent())` block and `log.warn` call
- The comment in `init.claudemd.test.ts` line 9
- The `az acr login` assertion in `init.test.ts` line 39
- The FROM-line assertion in `init.test.ts` line 45 (or update to new FROM if changed)
- The `BASE` constant in `dockerfile.test.ts` line 4 — update to match the new Dockerfile FROM

## Open Questions

- What is the new FROM line in the Dockerfile? (currently still azurecr.io — did the template
  change land or is it coming?)
- Does `execSync` have any remaining callers after removing `isAzPresent()`? If not, drop the import.

## Rounds

(none yet)

## Insights & Decisions

(none yet)
