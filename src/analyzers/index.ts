import { analyzeDotnet } from "./dotnet.js";
import { analyzeCompose } from "./compose.js";

export interface AnalysisResult {
  dotnet: string | null;
  compose: boolean;
}

export function analyzeProject(cwd: string): AnalysisResult {
  return {
    dotnet: analyzeDotnet(cwd),
    compose: analyzeCompose(cwd),
  };
}
