export type ParsedRepository = {
  owner: string;
  name: string;
  fullName: string;
  cloneUrl: string;
  htmlUrl: string;
};

export type RepositoryMetadata = {
  defaultBranch: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  topics: string[];
  license: string | null;
  primaryLanguage: string | null;
  homepage: string | null;
  languages: Record<string, number>;
};

export type FileInsight = {
  path: string;
  sizeBytes: number;
  lineCount: number;
  language: string;
  snippet: string;
};

export type LocalRepositoryAnalysis = {
  fileInsights: FileInsight[];
  keyFiles: Record<string, string>;
  metrics: {
    fileCount: number;
    lineEstimate: number;
    largestFiles: Array<{ path: string; sizeBytes: number }>;
  };
  detected: {
    packageManager: "npm" | "pnpm" | "yarn" | "bun" | "pip" | "go" | "cargo" | "unknown";
    frameworks: string[];
    scripts: Record<string, string>;
    entryPoints: string[];
    hasDocker: boolean;
    hasTests: boolean;
  };
};

export type RepoAnalysis = {
  repository: ParsedRepository & RepositoryMetadata;
  local: LocalRepositoryAnalysis;
  analyzedAt: string;
};
