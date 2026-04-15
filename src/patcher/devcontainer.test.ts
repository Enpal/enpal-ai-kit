import { describe, it, expect } from "vitest";
import { patchDevcontainer } from "./devcontainer.js";

const BASE_CONFIG = JSON.stringify(
  {
    name: "Dev Container",
    runArgs: ["--cap-add=NET_ADMIN"],
  },
  null,
  2
) + "\n";

describe("patchDevcontainer", () => {
  it("returns unchanged content when networkName is not provided", () => {
    const result = patchDevcontainer(BASE_CONFIG, {});
    expect(result).toBe(BASE_CONFIG);
  });

  it("returns unchanged content when compose is true but networkName is not provided", () => {
    const result = patchDevcontainer(BASE_CONFIG, { compose: true });
    expect(result).toBe(BASE_CONFIG);
  });

  it("returns unchanged content when compose is false and networkName is not provided", () => {
    const result = patchDevcontainer(BASE_CONFIG, { compose: false });
    expect(result).toBe(BASE_CONFIG);
  });

  it("injects --network= when networkName is provided (compose omitted)", () => {
    const result = patchDevcontainer(BASE_CONFIG, { networkName: "my-net" });
    const parsed = JSON.parse(result) as { runArgs: string[] };
    expect(parsed.runArgs).toContain("--network=my-net");
  });

  it("injects --network= when networkName is provided with compose true", () => {
    const result = patchDevcontainer(BASE_CONFIG, { compose: true, networkName: "my-net" });
    const parsed = JSON.parse(result) as { runArgs: string[] };
    expect(parsed.runArgs).toContain("--network=my-net");
  });

  it("preserves existing runArgs when adding network flag", () => {
    const result = patchDevcontainer(BASE_CONFIG, { networkName: "my-net" });
    const parsed = JSON.parse(result) as { runArgs: string[] };
    expect(parsed.runArgs).toContain("--cap-add=NET_ADMIN");
  });

  it("is idempotent — does not duplicate --network= entry", () => {
    const once = patchDevcontainer(BASE_CONFIG, { networkName: "my-net" });
    const twice = patchDevcontainer(once, { networkName: "my-net" });
    const parsed = JSON.parse(twice) as { runArgs: string[] };
    const count = parsed.runArgs.filter((a) => a.startsWith("--network=")).length;
    expect(count).toBe(1);
  });

  it("does not inject --network= when runArgs already has one", () => {
    const withNetwork = JSON.stringify(
      { name: "Dev Container", runArgs: ["--network=custom-net"] },
      null,
      2
    ) + "\n";
    const result = patchDevcontainer(withNetwork, { networkName: "my-net" });
    const parsed = JSON.parse(result) as { runArgs: string[] };
    const networkArgs = parsed.runArgs.filter((a) => a.startsWith("--network="));
    expect(networkArgs).toHaveLength(1);
    expect(networkArgs[0]).toBe("--network=custom-net");
  });

  it("works when runArgs is absent in base config", () => {
    const noRunArgs = JSON.stringify({ name: "Dev Container" }, null, 2) + "\n";
    const result = patchDevcontainer(noRunArgs, { networkName: "my-net" });
    const parsed = JSON.parse(result) as { runArgs: string[] };
    expect(parsed.runArgs).toContain("--network=my-net");
  });
});
