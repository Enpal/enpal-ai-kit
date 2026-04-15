## Why

After `enpaldev init` writes devcontainer files, the user has no indication that enpalspec is included in the container or how to initialise it. A "Next steps" note immediately after setup closes that gap while the user's attention is still on the terminal.

## What Changes

- After devcontainer files are written (and the CLAUDE.md check), a `note()` box titled "Next steps" is always displayed.
- The note informs the user that the devcontainer includes enpalspec and instructs them to run `enpalspec init` inside the container.

## Capabilities

### New Capabilities

- `enpalspec-init-hint`: Unconditional post-init note informing the user that enpalspec is available in the devcontainer and how to initialise it.

### Modified Capabilities

_(none)_

## Impact

- `src/commands/init.ts` — one `note()` call added before `outro()`
- No new dependencies
