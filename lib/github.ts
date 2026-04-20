import { Octokit } from "@octokit/rest";
import { z } from "zod";

export interface RepositoryAnalysis {
  owner: string;
  repo: string;
  fullName: string;
  defaultBranch: string;
  description: string;
  stars: number;
  forks: number;
  openIssues: number;
  license: string;
  homepage: string;
  topics: string[];
  languages: Array<{ name: string; bytes: number }>;
  fileCount: number;
  topLevelDirectories: string[];
  notableFiles: string[];
  detectedStack: string[];
  packageManager: string;
  installCommand: string;
  runCommand: string;
  testCommand: string;
  apiSurface: string[];
  dependencyHighlights: string[];
}

const githubUrlSchema = z
  .string()
  .url("A valid URL is required.")
  .refine((url) => {
    const { hostname } = new URL(url);
    return hostname === "github.com" || hostname === "www.github.com";
  }, "Only GitHub URLs are supported.");

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

export function parseGithubUrl(rawUrl: string) {
  const validatedUrl = githubUrlSchema.parse(rawUrl.trim());
  const url = new URL(validatedUrl);
  const [owner, repoWithMaybeGit] = url.pathname
    .replace(/^\/+/, "")
    .split("/")
    .filter(Boolean);

  if (!owner || !repoWithMaybeGit) {
    throw new Error("Please provide a repository URL in the format github.com/owner/repo");
  }

  const repo = repoWithMaybeGit.replace(/\.git$/i, "");

  if (!repo) {
    throw new Error("Could not determine repository name from URL.");
  }

  return { owner, repo };
}

async function readTextFile(
  owner: string,
  repo: string,
  path: string,
  ref: string
): Promise<string | null> {
  try {
    const response = await octokit.repos.getContent({ owner, repo, path, ref });
    const data = response.data;

    if (Array.isArray(data) || data.type !== "file" || !data.content) {
      return null;
    }

    const content = Buffer.from(data.content, "base64").toString("utf8");
    return content;
  } catch {
    return null;
  }
}

function detectPackageManager(filePaths: string[]) {
  if (filePaths.includes("pnpm-lock.yaml")) return "pnpm";
  if (filePaths.includes("yarn.lock")) return "yarn";
  if (filePaths.includes("bun.lockb") || filePaths.includes("bun.lock")) return "bun";
  return "npm";
}

function detectStack(filePaths: string[], packageJsonRaw: string | null) {
  const stack = new Set<string>();
  const has = (file: string) => filePaths.includes(file);
  const hasPattern = (pattern: RegExp) => filePaths.some((path) => pattern.test(path));

  if (has("package.json")) stack.add("Node.js");
  if (has("requirements.txt") || has("pyproject.toml")) stack.add("Python");
  if (has("go.mod")) stack.add("Go");
  if (has("Cargo.toml")) stack.add("Rust");
  if (has("pom.xml") || has("build.gradle") || has("build.gradle.kts")) stack.add("Java");
  if (has("Gemfile")) stack.add("Ruby");
  if (has("composer.json")) stack.add("PHP");
  if (has("next.config.js") || has("next.config.mjs") || has("next.config.ts")) {
    stack.add("Next.js");
  }
  if (has("vite.config.ts") || has("vite.config.js")) stack.add("Vite");
  if (has("docker-compose.yml") || has("Dockerfile")) stack.add("Docker");
  if (hasPattern(/^app\/api\//) || hasPattern(/^src\/api\//) || hasPattern(/\/controllers\//)) {
    stack.add("HTTP API");
  }

  if (packageJsonRaw) {
    try {
      const parsed = JSON.parse(packageJsonRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const deps = { ...(parsed.dependencies ?? {}), ...(parsed.devDependencies ?? {}) };
      if (deps.react) stack.add("React");
      if (deps.typescript) stack.add("TypeScript");
      if (deps.express) stack.add("Express");
      if (deps.fastify) stack.add("Fastify");
      if (deps.prisma) stack.add("Prisma");
    } catch {
      // Ignore malformed JSON.
    }
  }

  return Array.from(stack);
}

function detectApiSurface(filePaths: string[]) {
  const apiFiles = filePaths.filter(
    (path) =>
      /route\.(ts|js)$/.test(path) ||
      /controllers?\//.test(path) ||
      /api\//.test(path) ||
      /openapi\.(ya?ml|json)$/.test(path)
  );

  return apiFiles.slice(0, 20);
}

function detectDependencyHighlights(packageJsonRaw: string | null) {
  if (!packageJsonRaw) return [];

  try {
    const parsed = JSON.parse(packageJsonRaw) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const depEntries = Object.entries({
      ...(parsed.dependencies ?? {}),
      ...(parsed.devDependencies ?? {})
    });

    return depEntries
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, 30)
      .map(([name, version]) => `${name}@${version}`);
  } catch {
    return [];
  }
}

function getNpmScripts(packageJsonRaw: string | null) {
  const defaults = {
    installCommand: "npm install",
    runCommand: "npm run dev",
    testCommand: "npm test"
  };

  if (!packageJsonRaw) return defaults;

  try {
    const parsed = JSON.parse(packageJsonRaw) as {
      scripts?: Record<string, string>;
    };

    const scripts = parsed.scripts ?? {};

    return {
      installCommand: "npm install",
      runCommand: scripts.dev
        ? "npm run dev"
        : scripts.start
          ? "npm start"
          : defaults.runCommand,
      testCommand: scripts.test ? "npm test" : "npm run test --if-present"
    };
  } catch {
    return defaults;
  }
}

export async function analyzeRepository(githubUrl: string): Promise<RepositoryAnalysis> {
  const { owner, repo } = parseGithubUrl(githubUrl);

  const repoResponse = await octokit.repos.get({ owner, repo });
  const repoData = repoResponse.data;

  const [languagesResponse, treeResponse, packageJsonRaw] = await Promise.all([
    octokit.repos.listLanguages({ owner, repo }),
    octokit.git.getTree({
      owner,
      repo,
      tree_sha: repoData.default_branch,
      recursive: "true"
    }),
    readTextFile(owner, repo, "package.json", repoData.default_branch)
  ]);

  const filePaths = treeResponse.data.tree
    .filter((entry) => entry.type === "blob" && !!entry.path)
    .map((entry) => entry.path as string);

  const directories = Array.from(
    new Set(
      filePaths
        .map((path) => path.split("/")[0])
        .filter((segment) => segment && !segment.includes("."))
    )
  ).slice(0, 12);

  const notableFiles = filePaths
    .filter((path) => !path.includes("node_modules") && !path.includes("dist/"))
    .slice(0, 150);

  const languages = Object.entries(languagesResponse.data)
    .map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 10);

  const packageManager = detectPackageManager(filePaths);
  const scripts = getNpmScripts(packageJsonRaw);

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
    defaultBranch: repoData.default_branch,
    description: repoData.description ?? "",
    stars: repoData.stargazers_count,
    forks: repoData.forks_count,
    openIssues: repoData.open_issues_count,
    license: repoData.license?.spdx_id ?? "No license specified",
    homepage: repoData.homepage ?? "",
    topics: repoData.topics ?? [],
    languages,
    fileCount: filePaths.length,
    topLevelDirectories: directories,
    notableFiles,
    detectedStack: detectStack(filePaths, packageJsonRaw),
    packageManager,
    installCommand:
      packageManager === "pnpm"
        ? "pnpm install"
        : packageManager === "yarn"
          ? "yarn install"
          : packageManager === "bun"
            ? "bun install"
            : scripts.installCommand,
    runCommand:
      packageManager === "pnpm"
        ? scripts.runCommand.replace("npm run", "pnpm")
        : packageManager === "yarn"
          ? scripts.runCommand.replace("npm run ", "yarn ").replace("npm ", "yarn ")
          : packageManager === "bun"
            ? scripts.runCommand.replace("npm run", "bun run")
            : scripts.runCommand,
    testCommand:
      packageManager === "pnpm"
        ? scripts.testCommand.replace("npm", "pnpm")
        : packageManager === "yarn"
          ? scripts.testCommand.replace("npm run ", "yarn ").replace("npm ", "yarn ")
          : packageManager === "bun"
            ? scripts.testCommand.replace("npm", "bun")
            : scripts.testCommand,
    apiSurface: detectApiSurface(filePaths),
    dependencyHighlights: detectDependencyHighlights(packageJsonRaw)
  };
}
