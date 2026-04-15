import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// In the built CJS package, __dirname inside dist/index.js resolves to dist/.
// tsup's publicDir option copies the contents of templates/ into dist/ root —
// NOT into a dist/templates/ subdirectory.
//
// The bug: templatesDir() previously returned join(__dirname, "templates"),
// which resolved to dist/templates/ — a path that does not exist.
// The fix: templatesDir() returns __dirname, resolving to dist/ directly.
//
// These tests guard against that regression by checking the real build output.

const DIST_DIR = resolve(__dirname, "../../dist");

describe("template files are at dist/ root (not dist/templates/)", () => {
  it("dist/devcontainer.json exists", () => {
    expect(existsSync(join(DIST_DIR, "devcontainer.json"))).toBe(true);
  });

  it("dist/Dockerfile exists", () => {
    expect(existsSync(join(DIST_DIR, "Dockerfile"))).toBe(true);
  });

  it("dist/templates/ subdirectory does NOT exist — regression guard", () => {
    // If this directory appeared, templatesDir() using join(__dirname, 'templates')
    // would silently work again, masking any future reintroduction of the bug.
    expect(existsSync(join(DIST_DIR, "templates"))).toBe(false);
  });

  it("devcontainer.json is valid JSON and references the canonical Dockerfile", () => {
    const content = readFileSync(join(DIST_DIR, "devcontainer.json"), "utf8");
    const config = JSON.parse(content) as { build?: { dockerfile?: string } };
    // devcontainer.json uses build.dockerfile (not a direct image field) —
    // the canonical ACR image is referenced inside the Dockerfile
    expect(config.build?.dockerfile).toBe("Dockerfile");
  });

  it("Dockerfile references the canonical base image", () => {
    const content = readFileSync(join(DIST_DIR, "Dockerfile"), "utf8");
    expect(content).toContain(
      "FROM mcr.microsoft.com/devcontainers/base:ubuntu-24.04"
    );
  });
});
