/**
 * Patches a devcontainer.json string for Docker Compose network requirements.
 * Injects `--network=<networkName>` into runArgs only when `opts.networkName` is explicitly provided.
 */
export function patchDevcontainer(
  content: string,
  opts: { compose?: boolean; networkName?: string }
): string {
  if (opts.networkName === undefined) {
    return content;
  }

  const config = JSON.parse(content) as Record<string, unknown>;

  const runArgs: string[] = Array.isArray(config.runArgs)
    ? [...(config.runArgs as string[])]
    : [];

  if (!runArgs.some((a) => a.startsWith("--network="))) {
    runArgs.push(`--network=${opts.networkName}`);
  }

  config.runArgs = runArgs;

  return JSON.stringify(config, null, 2) + "\n";
}
