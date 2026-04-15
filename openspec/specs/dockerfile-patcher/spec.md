## ADDED Requirements

### Requirement: Node.js patcher uses Node 22 as the fallback version
When the detected Node version cannot be parsed to a major version number, or is
explicitly `"unknown"`, `patchDockerfile` SHALL use Node 22 (not 20) as the fallback
in the appended install block.

#### Scenario: Unrecognised version string falls back to Node 22
- **WHEN** `patchDockerfile` is called with a `node` value whose major version cannot
  be extracted by the `/(\d+)/` regex
- **THEN** the appended Node.js block uses `setup_22.x`

#### Scenario: Explicit "unknown" version falls back to Node 22
- **WHEN** `patchDockerfile` is called with `node: "unknown"`
- **THEN** the appended Node.js block uses `setup_22.x`

#### Scenario: Recognised version is not affected
- **WHEN** `patchDockerfile` is called with a parseable version (e.g. `"20.11.0"`)
- **THEN** the appended Node.js block uses the parsed major version (`setup_20.x`)
  regardless of the fallback default
