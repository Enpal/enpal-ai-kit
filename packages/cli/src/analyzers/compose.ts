import { existsSync } from "node:fs";
import { join } from "node:path";

const COMPOSE_FILES = [
  "docker-compose.yml",
  "docker-compose.yaml",
  "compose.yml",
  "compose.yaml",
];

/**
 * Detects Docker Compose in the given directory.
 * Returns true if any recognized Compose filename is found.
 */
export function analyzeCompose(cwd: string): boolean {
  return COMPOSE_FILES.some((file) => existsSync(join(cwd, file)));
}
