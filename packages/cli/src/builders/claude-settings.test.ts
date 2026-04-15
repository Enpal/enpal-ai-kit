import { describe, it, expect } from "vitest";
import { buildClaudeSettings } from "./claude-settings.js";

describe("buildClaudeSettings", () => {
  it("returns valid JSON", () => {
    const result = buildClaudeSettings();
    expect(() => JSON.parse(result)).not.toThrow();
  });

  it("allow list is complete", () => {
    const { permissions } = JSON.parse(buildClaudeSettings()) as {
      permissions: { allow: string[]; deny: string[] };
    };
    expect(permissions.allow).toEqual([
      "enpalspec *",
      "npm run *",
      "npm install *",
      "npm ci",
      "dotnet build *",
      "dotnet test *",
      "dotnet run *",
      "Read(~/.zshrc)",
    ]);
  });

  it("deny list blocks az CLI (4 forms)", () => {
    const { permissions } = JSON.parse(buildClaudeSettings()) as {
      permissions: { allow: string[]; deny: string[] };
    };
    const azRules = permissions.deny.filter((r) => r.includes("az"));
    expect(azRules).toHaveLength(4);
  });

  it("deny list blocks SSH read/write/exec (3 forms)", () => {
    const { permissions } = JSON.parse(buildClaudeSettings()) as {
      permissions: { allow: string[]; deny: string[] };
    };
    const sshRules = permissions.deny.filter((r) => r.includes("ssh") || r.includes(".ssh"));
    expect(sshRules).toHaveLength(3);
  });

  it("deny list blocks secrets/env files (3 patterns)", () => {
    const { permissions } = JSON.parse(buildClaudeSettings()) as {
      permissions: { allow: string[]; deny: string[] };
    };
    const secretRules = permissions.deny.filter(
      (r) => r.includes(".env") || r.includes("secrets")
    );
    expect(secretRules).toHaveLength(3);
  });

  it("bypass mode is disabled", () => {
    const settings = JSON.parse(buildClaudeSettings()) as {
      disableBypassPermissionsMode: string;
    };
    expect(settings.disableBypassPermissionsMode).toBe("disable");
  });
});
