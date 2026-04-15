import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { analyzeDotnet } from "./dotnet.js";

function makeTmp(): string {
  return mkdtempSync(join(tmpdir(), "dotnet-test-"));
}

describe("analyzeDotnet", () => {
  it("returns null when no .csproj or .sln is found", () => {
    const dir = makeTmp();
    expect(analyzeDotnet(dir)).toBeNull();
  });

  it("returns 'unknown' when only a .sln is found (no .csproj)", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "App.sln"), "");
    expect(analyzeDotnet(dir)).toBe("unknown");
  });

  it("returns version from <TargetFramework>net8.0</TargetFramework>", () => {
    const dir = makeTmp();
    writeFileSync(
      join(dir, "App.csproj"),
      "<Project><PropertyGroup><TargetFramework>net8.0</TargetFramework></PropertyGroup></Project>"
    );
    expect(analyzeDotnet(dir)).toBe("8.0");
  });

  it("returns version from <TargetFrameworks> (first entry)", () => {
    const dir = makeTmp();
    writeFileSync(
      join(dir, "App.csproj"),
      "<Project><PropertyGroup><TargetFrameworks>net8.0;net6.0</TargetFrameworks></PropertyGroup></Project>"
    );
    expect(analyzeDotnet(dir)).toBe("8.0");
  });

  it("returns 'unknown' when .csproj has no recognizable framework", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "App.csproj"), "<Project></Project>");
    expect(analyzeDotnet(dir)).toBe("unknown");
  });

  it("returns null for a non-existent directory", () => {
    expect(analyzeDotnet("/tmp/does-not-exist-xyz-123")).toBeNull();
  });
});
