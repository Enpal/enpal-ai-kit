import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs"],
  target: "node18",
  outDir: "dist",
  clean: true,
  publicDir: "templates",
  banner: {
    js: "#!/usr/bin/env node",
  },
  onSuccess: "cp templates/.zshrc dist/.zshrc && chmod +x dist/index.cjs",
});
