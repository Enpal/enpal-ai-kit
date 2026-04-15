import { defineCommand, runMain } from "citty";
import { initCommand } from "./commands/init.js";

const main = defineCommand({
  meta: {
    name: "enpal-ai-kit",
    version: "0.1.0",
    description: "Bootstrap a Claude Code devcontainer for any project — no auth required",
  },
  subCommands: {
    init: initCommand,
  },
});

runMain(main);
