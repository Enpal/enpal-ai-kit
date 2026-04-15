import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { analyzeCompose } from "./compose.js";

function makeTmp(): string {
  return mkdtempSync(join(tmpdir(), "compose-test-"));
}

describe("analyzeCompose", () => {
  it("returns false when no Compose file is found", () => {
    const dir = makeTmp();
    expect(analyzeCompose(dir)).toBe(false);
  });

  it("detects docker-compose.yml", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "docker-compose.yml"), "");
    expect(analyzeCompose(dir)).toBe(true);
  });

  it("detects docker-compose.yaml", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "docker-compose.yaml"), "");
    expect(analyzeCompose(dir)).toBe(true);
  });

  it("detects compose.yml", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "compose.yml"), "");
    expect(analyzeCompose(dir)).toBe(true);
  });

  it("detects compose.yaml", () => {
    const dir = makeTmp();
    writeFileSync(join(dir, "compose.yaml"), "");
    expect(analyzeCompose(dir)).toBe(true);
  });
});
