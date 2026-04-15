import { describe, it, expect, vi, beforeEach } from "vitest";
import { initCommand } from "./init.js";

const { mockText, mockPatchDevcontainer } = vi.hoisted(() => ({
  mockText: vi.fn(),
  mockPatchDevcontainer: vi.fn((s: string) => s),
}));

vi.mock("node:child_process", () => ({
  execSync: vi.fn(),
}));

vi.mock("@clack/prompts", () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  note: vi.fn(),
  confirm: vi.fn().mockResolvedValue(true),
  spinner: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() })),
  log: { warn: vi.fn() },
  cancel: vi.fn(),
  text: mockText,
}));

vi.mock("../analyzers/index.js", () => ({
  analyzeProject: vi.fn(() => ({ dotnet: null, compose: true })),
}));

vi.mock("../patcher/dockerfile.js", () => ({
  patchDockerfile: vi.fn((s: string) => s),
}));

vi.mock("../patcher/devcontainer.js", () => ({
  patchDevcontainer: mockPatchDevcontainer,
}));

vi.mock("node:fs", () => ({
  existsSync: vi.fn().mockReturnValue(false),
  mkdirSync: vi.fn(),
  readFileSync: vi.fn(() => "{}"),
  writeFileSync: vi.fn(),
}));

describe("init — interactive network prompt", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(process, "cwd").mockReturnValue("/fake/project");
    mockPatchDevcontainer.mockImplementation((s: string) => s);
  });

  it("4.1 Compose detected + blank prompt → patchDevcontainer called with networkName undefined", async () => {
    mockText.mockResolvedValue("");

    await (initCommand.run as Function)({});

    expect(mockText).toHaveBeenCalledOnce();
    expect(mockPatchDevcontainer).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ networkName: undefined })
    );
  });

  it("4.2 Compose detected + user enters name → patchDevcontainer called with that name", async () => {
    mockText.mockResolvedValue("my-net");

    await (initCommand.run as Function)({});

    expect(mockText).toHaveBeenCalledOnce();
    expect(mockPatchDevcontainer).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ networkName: "my-net" })
    );
  });

  it("4.3 --network flag set → prompt skipped, flag value used", async () => {
    await (initCommand.run as Function)({ args: { network: "flag-net" } });

    expect(mockText).not.toHaveBeenCalled();
    expect(mockPatchDevcontainer).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ networkName: "flag-net" })
    );
  });
});
