import { describe, it, expect, vi, beforeEach } from "vitest";
import { initCommand } from "./init.js";

const { mockOutro, mockWriteFileSync, mockMkdirSync } = vi.hoisted(() => ({
  mockOutro: vi.fn(),
  mockWriteFileSync: vi.fn(),
  mockMkdirSync: vi.fn(),
}));

vi.mock("node:child_process", () => ({
  execSync: vi.fn(),
}));

vi.mock("@clack/prompts", () => ({
  intro: vi.fn(),
  outro: mockOutro,
  note: vi.fn(),
  confirm: vi.fn().mockResolvedValue(true),
  spinner: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() })),
  log: { warn: vi.fn() },
  cancel: vi.fn(),
  text: vi.fn(),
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
  mkdirSync: mockMkdirSync,
  readFileSync: vi.fn(() => "{}"),
  writeFileSync: mockWriteFileSync,
}));

const SETTINGS_PATH = "/fake/project/.claude/settings.json";

describe("init — .claude/settings.json stamping", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.spyOn(process, "cwd").mockReturnValue("/fake/project");
    const fs = await import("node:fs");
    // Default: no files on disk
    vi.mocked(fs.existsSync).mockReturnValue(false);
  });

  it("3.1 writes settings.json when absent", async () => {
    await (initCommand.run as Function)({});

    const writtenPaths = mockWriteFileSync.mock.calls.map(([p]: [string]) => p);
    expect(writtenPaths).toContain(SETTINGS_PATH);
  });

  it("3.2 does not overwrite settings.json when already present", async () => {
    const fs = await import("node:fs");
    vi.mocked(fs.existsSync).mockImplementation(
      (p) => String(p) === SETTINGS_PATH
    );

    await (initCommand.run as Function)({});

    const writtenPaths = mockWriteFileSync.mock.calls.map(([p]: [string]) => p);
    expect(writtenPaths).not.toContain(SETTINGS_PATH);
  });

  it("3.3 settings.json not listed in banner when skipped", async () => {
    const fs = await import("node:fs");
    vi.mocked(fs.existsSync).mockImplementation(
      (p) => String(p) === SETTINGS_PATH
    );

    await (initCommand.run as Function)({});

    const outroArg: string = mockOutro.mock.calls[0][0];
    expect(outroArg).not.toContain(".claude/settings.json");
  });

  it("settings.json is listed in banner when written", async () => {
    await (initCommand.run as Function)({});

    const outroArg: string = mockOutro.mock.calls[0][0];
    expect(outroArg).toContain(".claude/settings.json");
  });

  it("3.4 settings.json not written when user cancels", async () => {
    const { confirm } = await import("@clack/prompts");
    vi.mocked(confirm).mockResolvedValueOnce(false);
    const exitSpy = vi.spyOn(process, "exit").mockImplementationOnce(
      (_code?: number): never => { throw new Error("process.exit"); }
    );

    await (initCommand.run as Function)({}).catch(() => {});

    const writtenPaths = mockWriteFileSync.mock.calls.map(([p]: [string]) => p);
    expect(writtenPaths).not.toContain(SETTINGS_PATH);
    exitSpy.mockRestore();
  });
});
