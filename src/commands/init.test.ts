import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Tests for template asset regression and init command behavior.
//
// Template tests guard against tsup publicDir regressions by checking the real
// build output. Init source tests verify removed behaviors stay removed.

const DIST_DIR = resolve(__dirname, "../../dist");
const INIT_SRC = resolve(__dirname, "./init.ts");

// --- Template asset regression (task 6.2 + 6.3) ---

describe("template assets are present and correct after build", () => {
  it("dist/Dockerfile exists", () => {
    expect(existsSync(join(DIST_DIR, "Dockerfile"))).toBe(true);
  });

  it("dist/devcontainer.json exists", () => {
    expect(existsSync(join(DIST_DIR, "devcontainer.json"))).toBe(true);
  });

  it("dist/.zshrc exists", () => {
    expect(existsSync(join(DIST_DIR, ".zshrc"))).toBe(true);
  });

  it("dist/templates/ subdirectory does NOT exist — regression guard", () => {
    expect(existsSync(join(DIST_DIR, "templates"))).toBe(false);
  });

  it("Dockerfile FROM line is ghcr.io/enpal/enpal-ai-kit:latest", () => {
    const content = readFileSync(join(DIST_DIR, "Dockerfile"), "utf8");
    expect(content.trimStart()).toMatch(/^FROM ghcr\.io\/enpal\/enpal-ai-kit:latest/);
  });

  it("Dockerfile contains no RUN npm install above the patch boundary", () => {
    const content = readFileSync(join(DIST_DIR, "Dockerfile"), "utf8");
    const beforeBoundary = content.split("# ---- [enpal-ai-kit] patch zone ----")[0] ?? content;
    expect(beforeBoundary).not.toContain("RUN npm install");
  });

  it("devcontainer.json remoteUser is vscode", () => {
    const content = readFileSync(join(DIST_DIR, "devcontainer.json"), "utf8");
    const config = JSON.parse(content) as { remoteUser: string };
    expect(config.remoteUser).toBe("vscode");
  });

  it("devcontainer.json mounts reference /home/vscode/.claude", () => {
    const content = readFileSync(join(DIST_DIR, "devcontainer.json"), "utf8");
    expect(content).toContain("/home/vscode/.claude");
  });
});

// --- init.ts source checks (task 6.4 + 6.5) ---

describe("init.ts source — removed behaviors", () => {
  it("does not contain an az CLI check (execSync with 'which az')", () => {
    const src = readFileSync(INIT_SRC, "utf8");
    expect(src).not.toContain("which az");
  });

  it("does not contain the enpalspec Next steps note() call", () => {
    const src = readFileSync(INIT_SRC, "utf8");
    expect(src).not.toContain("enpalspec init");
  });
});
