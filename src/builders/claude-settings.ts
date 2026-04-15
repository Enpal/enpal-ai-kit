const ALLOW: string[] = [
  "enpalspec *",
  "npm run *",
  "npm install *",
  "npm ci",
  "dotnet build *",
  "dotnet test *",
  "dotnet run *",
  "Read(~/.zshrc)",
];

const DENY: string[] = [
  // az CLI (4 forms)
  "Bash(az)",
  "Bash(az *)",
  "Bash(sudo az)",
  "Bash(sudo az *)",
  // SSH read/write/exec (3 forms)
  "Read(~/.ssh/*)",
  "Write(~/.ssh/*)",
  "Bash(ssh *)",
  // secrets/env files (3 patterns)
  "Read(**/.env)",
  "Read(**/.env.*)",
  "Read(**/secrets*)",
];

export function buildClaudeSettings(): string {
  return JSON.stringify(
    {
      permissions: {
        allow: ALLOW,
        deny: DENY,
      },
      disableBypassPermissionsMode: "disable",
    },
    null,
    2
  );
}
