const DOTNET_MARKER = "# [enpal-ai-kit] .NET SDK";

function dotnetBlock(version: string): string {
  const installPkg = version === "unknown" ? "dotnet-sdk-8.0" : `dotnet-sdk-${version}`;
  return [
    DOTNET_MARKER,
    "USER root",
    "RUN apt-get update && apt-get install -y --no-install-recommends \\",
    `    ${installPkg} \\`,
    "    && rm -rf /var/lib/apt/lists/*",
    "USER node",
    "",
  ].join("\n");
}

/**
 * Appends stack-specific install blocks to a Dockerfile string.
 * Only appends a block if the corresponding marker is not already present
 * (idempotent-safe).
 */
export function patchDockerfile(
  content: string,
  opts: { dotnet: string | null }
): string {
  let result = content;

  if (opts.dotnet !== null && !result.includes(DOTNET_MARKER)) {
    result = result.trimEnd() + "\n\n" + dotnetBlock(opts.dotnet);
  }

  return result;
}
