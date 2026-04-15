import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Detects .NET projects in the given directory.
 * Returns the version string (e.g. "8.0"), "unknown" if detected but no version
 * found, or null if no .NET markers are present.
 */
export function analyzeDotnet(cwd: string): string | null {
  let entries: string[];
  try {
    entries = readdirSync(cwd);
  } catch {
    return null;
  }

  const csproj = entries.find((e) => e.endsWith(".csproj"));
  const hasSln = entries.some((e) => e.endsWith(".sln"));

  if (!csproj && !hasSln) {
    return null;
  }

  if (!csproj) {
    // .sln present but no .csproj at root
    return "unknown";
  }

  const content = readFileSync(join(cwd, csproj), "utf8");

  // Try <TargetFramework>net8.0</TargetFramework>
  const single = content.match(/<TargetFramework>([^<]+)<\/TargetFramework>/);
  if (single) {
    return parseFrameworkVersion(single[1]);
  }

  // Try first entry of <TargetFrameworks>net8.0;net6.0</TargetFrameworks>
  const multi = content.match(/<TargetFrameworks>([^<]+)<\/TargetFrameworks>/);
  if (multi) {
    const first = multi[1].split(";")[0].trim();
    return parseFrameworkVersion(first);
  }

  return "unknown";
}

function parseFrameworkVersion(framework: string): string {
  // net8.0 → "8.0", netcoreapp3.1 → "3.1", net48 → "4.8"
  const match = framework.match(/^net(\d+(?:\.\d+)?)$/);
  if (match) return match[1];

  const coreMatch = framework.match(/^netcoreapp(\d+\.\d+)$/);
  if (coreMatch) return coreMatch[1];

  return "unknown";
}
