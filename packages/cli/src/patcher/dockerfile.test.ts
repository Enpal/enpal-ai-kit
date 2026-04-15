import { describe, it, expect } from "vitest";
import { patchDockerfile } from "./dockerfile.js";

const BASE = `FROM mcr.microsoft.com/devcontainers/base:ubuntu-24.04\n`;

describe("patchDockerfile", () => {
  it("returns unchanged content when no stack detected", () => {
    const result = patchDockerfile(BASE, { dotnet: null });
    expect(result).toBe(BASE);
  });

  it("appends .NET block when dotnet version provided", () => {
    const result = patchDockerfile(BASE, { dotnet: "8.0" });
    expect(result).toContain("# [enpaldev] .NET SDK");
    expect(result).toContain("USER root");
    expect(result).toContain("dotnet-sdk-8.0");
    expect(result).toContain("USER vscode");
  });

  it("appends .NET block with fallback package when version is unknown", () => {
    const result = patchDockerfile(BASE, { dotnet: "unknown" });
    expect(result).toContain("# [enpaldev] .NET SDK");
    expect(result).toContain("dotnet-sdk-8.0");
  });

  it("is idempotent — does not append a block that already exists", () => {
    const withDotnet = patchDockerfile(BASE, { dotnet: "8.0" });
    const again = patchDockerfile(withDotnet, { dotnet: "8.0" });
    const occurrences = (again.match(/# \[enpaldev\] \.NET SDK/g) ?? []).length;
    expect(occurrences).toBe(1);
  });
});
