import { describe, it, expect, vi, beforeEach } from "vitest";
import { initCommand } from "./init.js";

const { mockLogWarn, mockNote } = vi.hoisted(() => ({
  mockLogWarn: vi.fn(),
  mockNote: vi.fn(),
}));

vi.mock("node:child_process", () => ({
  execSync: vi.fn(),
}));

vi.mock("@clack/prompts", () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  note: mockNote,
  confirm: vi.fn().mockResolvedValue(true),
  spinner: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() })),
  log: { warn: mockLogWarn },
  cancel: vi.fn(),
}));

vi.mock("../analyzers/index.js", () => ({
  analyzeProject: vi.fn(() => ({ dotnet: null, compose: false })),
}));

vi.mock("../patcher/dockerfile.js", () => ({
  patchDockerfile: vi.fn((s: string) => s),
}));

vi.mock("../patcher/devcontainer.js", () => ({
  patchDevcontainer: vi.fn((s: string) => s),
}));

vi.mock("node:fs", () => ({
  existsSync: vi.fn(),
  mkdirSync: vi.fn(),
  readFileSync: vi.fn(() => "{}"),
  writeFileSync: vi.fn(),
}));

describe("init — Next steps note", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.spyOn(process, "cwd").mockReturnValue("/fake/project");
    const fs = await import("node:fs");
    vi.mocked(fs.existsSync).mockReturnValue(false);
  });

  it("always shows Next steps note after writing files", async () => {
    await (initCommand.run as Function)({});

    expect(mockNote).toHaveBeenCalledWith(
      expect.stringContaining("enpalspec init"),
      "Next steps"
    );
  });
});

describe("init — CLAUDE.md check", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.spyOn(process, "cwd").mockReturnValue("/fake/project");
    const fs = await import("node:fs");
    // Default: nothing on disk — no overwrite prompt, no CLAUDE.md
    vi.mocked(fs.existsSync).mockReturnValue(false);
  });

  it("warns when CLAUDE.md is absent", async () => {
    await (initCommand.run as Function)({});

    expect(mockLogWarn).toHaveBeenCalledWith(
      expect.stringContaining("No CLAUDE.md found")
    );
  });

  it("does not warn when CLAUDE.md is present", async () => {
    const fs = await import("node:fs");
    vi.mocked(fs.existsSync).mockImplementation((p) =>
      String(p).endsWith("CLAUDE.md")
    );

    await (initCommand.run as Function)({});

    const claudeMdWarnings = mockLogWarn.mock.calls.filter(([msg]) =>
      String(msg).includes("No CLAUDE.md found")
    );
    expect(claudeMdWarnings).toHaveLength(0);
  });
});
