import { defineCommand } from "citty";
import {
  intro,
  outro,
  note,
  confirm,
  spinner,
  log,
  cancel,
  text,
} from "@clack/prompts";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { analyzeProject } from "../analyzers/index.js";
import { patchDockerfile } from "../patcher/dockerfile.js";
import { patchDevcontainer } from "../patcher/devcontainer.js";
import { buildClaudeSettings } from "../builders/claude-settings.js";

// __dirname is a CJS global — available because tsup compiles to CJS

function templatesDir(): string {
  // tsup publicDir copies templates/ contents to dist/ root (same dir as index.js)
  return __dirname;
}

export const initCommand = defineCommand({
  meta: {
    name: "init",
    description: "Bootstrap a devcontainer for AI-assisted development",
  },
  args: {
    network: {
      type: "string",
      alias: "n",
      description: "Docker network name to inject into devcontainer.json runArgs",
    },
  },
  async run({ args = {} as { network?: string } } = {} as never) {
    const cwd = process.cwd();

    intro("enpaldev init");

    // --- 5.3 Run analyzers ---
    const s = spinner();
    s.start("Analysing project stack...");
    const analysis = analyzeProject(cwd);
    s.stop("Analysis complete");

    // 3.1 Decouple resolved network from raw args
    let networkName: string | undefined = args.network;

    // 3.2 Prompt for network name when Compose is detected and flag was not provided
    if (analysis.compose && !args.network) {
      const response = await text({
        message: "Docker network name to share (leave blank to skip):",
        placeholder: "",
      });
      if (typeof response === "string" && response.trim() !== "") {
        networkName = response.trim();
      }
    }

    const detectedParts: string[] = [];
    if (analysis.dotnet !== null)
      detectedParts.push(
        `.NET${analysis.dotnet === "unknown" ? " (version unknown — will use 8.0)" : ` ${analysis.dotnet}`}`
      );
    if (analysis.compose) detectedParts.push("Docker Compose");
    // 3.3 Use networkName (not args.network) for the Docker network line
    if (networkName) detectedParts.push(`Docker network: ${networkName}`);

    if (detectedParts.length > 0) {
      note(detectedParts.map((p) => `  • ${p}`).join("\n"), "Detected stack");
    } else {
      note("No .NET or Docker Compose detected.\nBase template will be written unchanged.", "Detected stack");
    }

    // --- 5.5 Check for existing .devcontainer/ files ---
    const devcontainerDir = join(cwd, ".devcontainer");
    const existingDevcontainerJson = existsSync(join(devcontainerDir, "devcontainer.json"));
    const existingDockerfile = existsSync(join(devcontainerDir, "Dockerfile"));

    if (existingDevcontainerJson || existingDockerfile) {
      const existing = [
        existingDevcontainerJson && ".devcontainer/devcontainer.json",
        existingDockerfile && ".devcontainer/Dockerfile",
      ]
        .filter(Boolean)
        .join(", ");

      const overwrite = await confirm({
        message: `Existing file(s) found: ${existing}\nOverwrite?`,
        initialValue: false,
      });

      if (!overwrite || typeof overwrite !== "boolean") {
        cancel("Aborted — no files written.");
        process.exit(0);
      }
    }

    // --- 5.4 Confirm before writing ---
    const proceed = await confirm({
      message:
        detectedParts.length > 0
          ? `Write .devcontainer/ with the patches shown above?`
          : `Write base .devcontainer/ template?`,
      initialValue: true,
    });

    if (!proceed || typeof proceed !== "boolean") {
      cancel("Cancelled — no files written.");
      process.exit(0);
    }

    // --- 5.6 Read templates, apply patches, write to .devcontainer/ ---
    const tplDir = templatesDir();

    const rawDevcontainer = readFileSync(join(tplDir, "devcontainer.json"), "utf8");
    const rawDockerfile = readFileSync(join(tplDir, "Dockerfile"), "utf8");
    const rawZshrc = readFileSync(join(tplDir, ".zshrc"), "utf8");

    // 3.4 Pass networkName (not args.network) to patchDevcontainer
    const patchedDevcontainer = patchDevcontainer(rawDevcontainer, {
      compose: analysis.compose,
      networkName,
    });
    const patchedDockerfile = patchDockerfile(rawDockerfile, {
      dotnet: analysis.dotnet,
    });

    mkdirSync(devcontainerDir, { recursive: true });

    const devcontainerJsonPath = join(devcontainerDir, "devcontainer.json");
    const dockerfilePath = join(devcontainerDir, "Dockerfile");
    const zshrcPath = join(devcontainerDir, ".zshrc");

    writeFileSync(devcontainerJsonPath, patchedDevcontainer, "utf8");
    writeFileSync(dockerfilePath, patchedDockerfile, "utf8");
    writeFileSync(zshrcPath, rawZshrc, "utf8");

    // --- Claude settings ---
    const claudeSettingsPath = join(cwd, ".claude", "settings.json");
    let wroteClaudeSettings = false;
    if (!existsSync(claudeSettingsPath)) {
      mkdirSync(join(cwd, ".claude"), { recursive: true });
      writeFileSync(claudeSettingsPath, buildClaudeSettings(), "utf8");
      wroteClaudeSettings = true;
    }

    // --- 5.7 CLAUDE.md check ---
    if (!existsSync(join(cwd, "CLAUDE.md"))) {
      log.warn(
        "No CLAUDE.md found.\n" +
          "Create one at the project root and reference your architecture docs —\n" +
          "enpalspec and Claude Code use it to understand your project."
      );
    }

    // --- 5.8 Next steps ---
    note(
      "The devcontainer includes enpalspec.\n" +
        "Run `enpalspec init` inside the container to set up your project workflow.",
      "Next steps"
    );

    // --- 5.9 Success banner ---
    const writtenFiles = [
      "  .devcontainer/devcontainer.json",
      "  .devcontainer/Dockerfile",
      "  .devcontainer/.zshrc",
      ...(wroteClaudeSettings ? ["  .claude/settings.json"] : []),
    ];
    outro(`Done! Files written:\n` + writtenFiles.join("\n"));
  },
});
