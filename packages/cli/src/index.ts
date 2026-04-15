import { defineCommand, runMain } from "citty";
import { initCommand } from "./commands/init.js";

const main = defineCommand({
  meta: {
    name: "enpaldev",
    version: "0.1.0",
    description: "Bootstrap AI-assisted development tooling for your project",
  },
  subCommands: {
    init: initCommand,
  },
});

runMain(main);
