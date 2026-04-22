import os from "node:os";
import path from "node:path";

import fs from "fs-extra";
import { simpleGit } from "simple-git";

import type { FileInsight, LocalRepositoryAnalysis, ParsedRepository } from "@/types/repo";

const MAX_FILE_SIZE_BYTES = 180_000;
const MAX_INSIGHT_FILES = 80;
const MAX_SNIPPET_CHARS = 900;
const MAX_KEY_FILE_CHARS = 14_000;

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".next",
  ".turbo",
  ".idea",
  ".vscode",
  "node_modules",
  "dist",
  "build",
  "coverage",
  "vendor",
  "tmp",
  "out",
]);

const KEY_FILE_CANDIDATES = new Set([
  "README.md",
  "README.mdx",
  "package.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lockb",
  "requirements.txt",
  "pyproject.toml",
  "Dockerfile",
  "docker-compose.yml",
  "go.mod",
  "Cargo.toml",
  "Makefile",
  "Procfile",
  "tsconfig.json",
]);

const ENTRY_POINT_CANDIDATES = [
  "src/main.ts",
  "src/main.tsx",
  "src/index.ts",
  "src/index.tsx",
  "src/app.ts",
  "src/app.tsx",
  "src/server.ts",
  "src/server.js",
  "index.ts",
  "index.tsx",
  "index.js",
  "main.py",
  "main.go",
];

const FILE_EXTENSION_LANGUAGE: Record<string, string> = {
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".mjs": "JavaScript",
  ".cjs": "JavaScript",
  ".json": "JSON",
  ".md": "Markdown",
  ".mdx": "Markdown",
  ".py": "Python",
  ".go": "Go",
  ".rs": "Rust",
  ".java": "Java",
  ".kt": "Kotlin",
  ".rb": "Ruby",
  ".php": "PHP",
  ".sh": "Shell",
  ".toml": "TOML",
  ".yml": "YAML",
  ".yaml": "YAML",
  ".css": "CSS",
  ".scss": "SCSS",
  ".sql": "SQL",
  ".graphql": "GraphQL",
};

const TEXT_EXTENSIONS = new Set(Object.keys(FILE_EXTENSION_LANGUAGE).concat(["", ".env", ".txt", ".lock"]));

export async function analyzeRepository(parsed: ParsedRepository): Promise<LocalRepositoryAnalysis> {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), "repo-to-readme-"));

  try {
    await simpleGit().clone(parsed.cloneUrl, workspace, ["--depth", "1", "--single-branch"]);

    const allFiles = await walkFiles(workspace);
    const insights: FileInsight[] = [];
    const keyFiles: Record<string, string> = {};
    const languageCounts: Record<string, number> = {};

    let lineEstimate = 0;

    for (const relativePath of allFiles) {
      const absolutePath = path.join(workspace, relativePath);
      const stat = await fs.stat(absolutePath);
      if (!stat.isFile()) {
        continue;
      }

      if (KEY_FILE_CANDIDATES.has(path.basename(relativePath))) {
        const keyContent = await readTextContent(absolutePath, MAX_KEY_FILE_CHARS);
        if (keyContent) {
          keyFiles[relativePath] = keyContent;
        }
      }

      if (stat.size > MAX_FILE_SIZE_BYTES || !isTextFile(relativePath)) {
        continue;
      }

      const text = await readTextContent(absolutePath, MAX_FILE_SIZE_BYTES);
      if (!text) {
        continue;
      }

      const lineCount = text.split(/\r?\n/).length;
      lineEstimate += lineCount;

      const language = detectLanguage(relativePath);
      languageCounts[language] = (languageCounts[language] ?? 0) + 1;

      if (insights.length < MAX_INSIGHT_FILES) {
        insights.push({
          path: relativePath,
          sizeBytes: stat.size,
          lineCount,
          language,
          snippet: text.slice(0, MAX_SNIPPET_CHARS),
        });
      }
    }

    const packageJsonRaw = keyFiles["package.json"];
    const scripts = extractPackageScripts(packageJsonRaw);

    const frameworks = detectFrameworks({
      files: allFiles,
      packageJsonRaw,
    });

    const hasTests = allFiles.some((file) =>
      /(^|\/)test(s)?\//i.test(file) || /\.(test|spec)\.[a-z0-9]+$/i.test(file),
    );

    const hasDocker = allFiles.some((file) => {
      const lower = file.toLowerCase();
      return lower === "dockerfile" || lower.endsWith("docker-compose.yml") || lower.endsWith("docker-compose.yaml");
    });

    const packageManager = detectPackageManager(allFiles);

    const entryPoints = ENTRY_POINT_CANDIDATES.filter((candidate) => allFiles.includes(candidate));

    const largestFiles = await extractLargestFiles(workspace, allFiles, 6);

    return {
      fileInsights: insights,
      keyFiles,
      metrics: {
        fileCount: allFiles.length,
        lineEstimate,
        largestFiles,
      },
      detected: {
        packageManager,
        frameworks,
        scripts,
        entryPoints,
        hasDocker,
        hasTests,
      },
    };
  } finally {
    await fs.remove(workspace);
  }
}

async function walkFiles(root: string): Promise<string[]> {
  const result: string[] = [];
  const queue: string[] = [root];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      continue;
    }

    const entries = await fs.readdir(current, { withFileTypes: true });

    for (const entry of entries) {
      const absolutePath = path.join(current, entry.name);
      const relativePath = path.relative(root, absolutePath).replace(/\\/g, "/");

      if (entry.isDirectory()) {
        if (IGNORED_DIRECTORIES.has(entry.name)) {
          continue;
        }

        queue.push(absolutePath);
        continue;
      }

      if (entry.isFile()) {
        result.push(relativePath);
      }
    }
  }

  return result.sort((a, b) => a.localeCompare(b));
}

async function readTextContent(filePath: string, hardLimitBytes: number): Promise<string | null> {
  const buffer = await fs.readFile(filePath);
  if (buffer.length > hardLimitBytes) {
    return null;
  }

  if (buffer.includes(0)) {
    return null;
  }

  return buffer.toString("utf8");
}

function detectLanguage(filePath: string): string {
  const extension = path.extname(filePath).toLowerCase();
  return FILE_EXTENSION_LANGUAGE[extension] ?? "Text";
}

function isTextFile(filePath: string): boolean {
  const basename = path.basename(filePath).toLowerCase();
  if (["dockerfile", "makefile", "procfile"].includes(basename)) {
    return true;
  }

  const extension = path.extname(filePath).toLowerCase();
  return TEXT_EXTENSIONS.has(extension);
}

function extractPackageScripts(packageJsonRaw: string | undefined): Record<string, string> {
  if (!packageJsonRaw) {
    return {};
  }

  try {
    const parsed = JSON.parse(packageJsonRaw) as { scripts?: Record<string, string> };
    return parsed.scripts ?? {};
  } catch {
    return {};
  }
}

function detectFrameworks({
  files,
  packageJsonRaw,
}: {
  files: string[];
  packageJsonRaw: string | undefined;
}): string[] {
  const frameworks = new Set<string>();

  if (packageJsonRaw) {
    try {
      const parsed = JSON.parse(packageJsonRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const deps = {
        ...(parsed.dependencies ?? {}),
        ...(parsed.devDependencies ?? {}),
      };

      if (deps.next) frameworks.add("Next.js");
      if (deps.react) frameworks.add("React");
      if (deps.vue) frameworks.add("Vue");
      if (deps.svelte) frameworks.add("Svelte");
      if (deps["@nestjs/core"]) frameworks.add("NestJS");
      if (deps.express) frameworks.add("Express");
      if (deps.fastify) frameworks.add("Fastify");
      if (deps.hono) frameworks.add("Hono");
      if (deps.astro) frameworks.add("Astro");
      if (deps["react-native"]) frameworks.add("React Native");
    } catch {
      // Ignore JSON parsing errors and continue with file-based heuristics.
    }
  }

  if (files.includes("requirements.txt") || files.includes("pyproject.toml")) frameworks.add("Python");
  if (files.includes("go.mod")) frameworks.add("Go");
  if (files.includes("Cargo.toml")) frameworks.add("Rust");
  if (files.some((file) => file.endsWith(".java"))) frameworks.add("Java");

  return Array.from(frameworks);
}

function detectPackageManager(files: string[]): LocalRepositoryAnalysis["detected"]["packageManager"] {
  if (files.includes("pnpm-lock.yaml")) return "pnpm";
  if (files.includes("yarn.lock")) return "yarn";
  if (files.includes("bun.lockb") || files.includes("bun.lock")) return "bun";
  if (files.includes("package-lock.json")) return "npm";
  if (files.includes("requirements.txt") || files.includes("pyproject.toml")) return "pip";
  if (files.includes("go.mod")) return "go";
  if (files.includes("Cargo.toml")) return "cargo";
  return "unknown";
}

async function extractLargestFiles(
  root: string,
  files: string[],
  count: number,
): Promise<Array<{ path: string; sizeBytes: number }>> {
  const withSizes: Array<{ path: string; sizeBytes: number }> = [];

  for (const relativePath of files) {
    const stat = await fs.stat(path.join(root, relativePath));
    if (!stat.isFile()) {
      continue;
    }

    withSizes.push({
      path: relativePath,
      sizeBytes: stat.size,
    });
  }

  return withSizes
    .sort((a, b) => b.sizeBytes - a.sizeBytes)
    .slice(0, count);
}
