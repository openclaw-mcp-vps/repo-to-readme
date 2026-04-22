import OpenAI from "openai";

import type { RepoAnalysis } from "@/types/repo";

type ReadmeGenerationResult = {
  readme: string;
  model: string;
  fallback: boolean;
};

export async function generateReadme(analysis: RepoAnalysis): Promise<ReadmeGenerationResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

  if (!apiKey) {
    return {
      readme: buildFallbackReadme(analysis),
      model: "heuristic-fallback",
      fallback: true,
    };
  }

  try {
    const client = new OpenAI({ apiKey });
    const prompt = buildPrompt(analysis);

    const response = await client.responses.create({
      model,
      temperature: 0.2,
      max_output_tokens: 4_000,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                "You are a senior developer advocate writing production README files.",
                "Always output valid markdown only, no prose before or after.",
                "Use concise language and include practical setup commands.",
                "Include these sections in order:",
                "1) Title + one-line value proposition",
                "2) Badges",
                "3) Table of Contents",
                "4) Why this project exists",
                "5) Features",
                "6) Quickstart",
                "7) Installation",
                "8) Configuration",
                "9) API Reference",
                "10) Usage Examples",
                "11) Project Structure",
                "12) Testing",
                "13) Deployment",
                "14) Troubleshooting",
                "15) Contributing",
                "16) License",
                "When data is unavailable, infer responsibly and label assumptions.",
              ].join("\n"),
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: prompt,
            },
          ],
        },
      ],
    });

    const readme = response.output_text?.trim();
    if (!readme) {
      throw new Error("The language model returned an empty README.");
    }

    return {
      readme,
      model,
      fallback: false,
    };
  } catch {
    return {
      readme: buildFallbackReadme(analysis),
      model: "heuristic-fallback",
      fallback: true,
    };
  }
}

function buildPrompt(analysis: RepoAnalysis): string {
  return [
    "Generate a polished README for the following repository analysis.",
    "Prioritize correctness, runnable instructions, and practical examples.",
    "Repository analysis JSON:",
    JSON.stringify(analysis, null, 2),
  ].join("\n\n");
}

function buildFallbackReadme(analysis: RepoAnalysis): string {
  const { repository, local } = analysis;
  const packageManager = local.detected.packageManager;
  const installCommand = resolveInstallCommand(packageManager);
  const devCommand = resolveRunCommand(packageManager, "dev");
  const testCommand = resolveRunCommand(packageManager, "test");

  const topFeatures = [
    `Repository scan across ${local.metrics.fileCount} files with language and entry-point detection`,
    "README generation that includes quickstart, setup, API surface, and examples",
    "Copy-and-download output flow for direct handoff to project maintainers",
    local.detected.hasTests ? "Test-aware docs section using discovered test scripts" : "Testing guidance generated from detected project conventions",
  ];

  const badges = [
    `![Stars](https://img.shields.io/github/stars/${repository.fullName}?style=flat-square)`,
    `![Forks](https://img.shields.io/github/forks/${repository.fullName}?style=flat-square)`,
    repository.primaryLanguage
      ? `![Language](https://img.shields.io/badge/language-${encodeBadgeValue(repository.primaryLanguage)}-2f81f7?style=flat-square)`
      : null,
    repository.license && repository.license !== "NOASSERTION"
      ? `![License](https://img.shields.io/badge/license-${encodeBadgeValue(repository.license)}-3fb950?style=flat-square)`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const apiEndpoints = guessApiReference(local);
  const examples = guessUsageExamples(local);
  const projectTree = buildProjectTree(local);
  const troubleshooting = buildTroubleshooting(local);
  const detectedScripts = Object.entries(local.detected.scripts)
    .slice(0, 10)
    .map(([name, command]) => `- \`${name}\`: \`${command}\``)
    .join("\n");

  return [
    `# ${repository.name}`,
    "",
    repository.description || `Production-grade project in ${repository.primaryLanguage ?? "multiple languages"}.`,
    "",
    badges,
    "",
    "## Table of Contents",
    "",
    "- [Why this project exists](#why-this-project-exists)",
    "- [Features](#features)",
    "- [Quickstart](#quickstart)",
    "- [Installation](#installation)",
    "- [Configuration](#configuration)",
    "- [API Reference](#api-reference)",
    "- [Usage Examples](#usage-examples)",
    "- [Project Structure](#project-structure)",
    "- [Testing](#testing)",
    "- [Deployment](#deployment)",
    "- [Troubleshooting](#troubleshooting)",
    "- [Contributing](#contributing)",
    "- [License](#license)",
    "",
    "## Why this project exists",
    "",
    [
      "Projects ship faster than docs.",
      "This codebase already contains enough structure to document itself, but collecting setup steps, API shape, and examples manually is expensive.",
      "This README captures the practical onboarding path so contributors can run, test, and extend the project quickly.",
    ].join(" "),
    "",
    "## Features",
    "",
    ...topFeatures.map((item) => `- ${item}`),
    "",
    "## Quickstart",
    "",
    "```bash",
    "git clone " + repository.cloneUrl,
    `cd ${repository.name}`,
    installCommand,
    devCommand,
    "```",
    "",
    "## Installation",
    "",
    "1. Clone the repository.",
    "2. Install dependencies with your package manager.",
    "3. Add runtime configuration in an `.env` file if required.",
    "4. Start local development and verify key endpoints.",
    "",
    "```bash",
    installCommand,
    "```",
    "",
    "Detected scripts:",
    "",
    detectedScripts || "- No package scripts detected. Use language-native commands.",
    "",
    "## Configuration",
    "",
    "Create an environment file and set only what your deployment actually needs:",
    "",
    "```bash",
    "# Example",
    "NODE_ENV=development",
    "PORT=3000",
    "```",
    "",
    "If this repository uses third-party services (database, auth, storage), keep local `.env` and production secrets aligned by name.",
    "",
    "## API Reference",
    "",
    apiEndpoints,
    "",
    "## Usage Examples",
    "",
    examples,
    "",
    "## Project Structure",
    "",
    "```text",
    projectTree,
    "```",
    "",
    "## Testing",
    "",
    local.detected.hasTests
      ? `Run tests with:\n\n\`\`\`bash\n${testCommand}\n\`\`\``
      : "No explicit test suite was detected. Add smoke tests for your primary user flow before release.",
    "",
    "## Deployment",
    "",
    "- Build the project in CI before deploy.",
    "- Inject environment variables through your hosting provider's secret manager.",
    "- Run database or migration steps (if any) as part of release automation.",
    "- Monitor logs and error rates for the first 24 hours after each rollout.",
    "",
    "## Troubleshooting",
    "",
    troubleshooting,
    "",
    "## Contributing",
    "",
    "1. Fork the repository.",
    "2. Create a focused branch for your change.",
    "3. Add or update tests for behavior changes.",
    "4. Open a pull request with context and verification steps.",
    "",
    "## License",
    "",
    repository.license && repository.license !== "NOASSERTION"
      ? `Licensed under **${repository.license}**.`
      : "License is not explicitly declared. Add a LICENSE file before distributing publicly.",
  ].join("\n");
}

function resolveInstallCommand(packageManager: RepoAnalysis["local"]["detected"]["packageManager"]): string {
  switch (packageManager) {
    case "pnpm":
      return "pnpm install";
    case "yarn":
      return "yarn install";
    case "bun":
      return "bun install";
    case "pip":
      return "python -m pip install -r requirements.txt";
    case "go":
      return "go mod download";
    case "cargo":
      return "cargo build";
    case "npm":
      return "npm install";
    default:
      return "# Install dependencies for your stack";
  }
}

function resolveRunCommand(
  packageManager: RepoAnalysis["local"]["detected"]["packageManager"],
  scriptName: string,
): string {
  switch (packageManager) {
    case "pnpm":
      return `pnpm ${scriptName}`;
    case "yarn":
      return `yarn ${scriptName}`;
    case "bun":
      return `bun run ${scriptName}`;
    case "pip":
      return scriptName === "test" ? "pytest" : "python main.py";
    case "go":
      return scriptName === "test" ? "go test ./..." : "go run .";
    case "cargo":
      return scriptName === "test" ? "cargo test" : "cargo run";
    case "npm":
      return `npm run ${scriptName}`;
    default:
      return "# Run your project command";
  }
}

function guessApiReference(local: RepoAnalysis["local"]): string {
  const routeCandidates = local.fileInsights
    .map((file) => file.path)
    .filter((file) =>
      /(^|\/)api\//i.test(file) ||
      /route\.(ts|js)$/i.test(file) ||
      /(controller|handler)\.(ts|js|py|go)$/i.test(file),
    )
    .slice(0, 8);

  if (routeCandidates.length === 0) {
    return [
      "No explicit route map was discovered in the sampled files.",
      "Document your primary entry points with request and response examples once your interfaces stabilize.",
    ].join("\n\n");
  }

  return [
    "Detected route-like files:",
    "",
    ...routeCandidates.map((routePath) => `- \`${routePath}\``),
    "",
    "For each endpoint, include method, auth requirements, request shape, response shape, and failure modes.",
  ].join("\n");
}

function guessUsageExamples(local: RepoAnalysis["local"]): string {
  const entry = local.detected.entryPoints[0];

  if (entry?.endsWith(".py")) {
    return [
      "```bash",
      "python main.py --help",
      "```",
      "",
      "```python",
      "# Example invocation pattern",
      "from main import run",
      "run()",
      "```",
    ].join("\n");
  }

  if (entry?.endsWith(".go")) {
    return [
      "```bash",
      "go run .",
      "```",
      "",
      "```bash",
      "curl -sS http://localhost:3000/health",
      "```",
    ].join("\n");
  }

  return [
    "```bash",
    "npm run dev",
    "```",
    "",
    "```bash",
    "curl -sS http://localhost:3000/api/health",
    "```",
  ].join("\n");
}

function buildProjectTree(local: RepoAnalysis["local"]): string {
  const topLevel = local.fileInsights
    .map((file) => file.path)
    .filter((filePath) => !filePath.includes("/"))
    .slice(0, 12);

  const srcFiles = local.fileInsights
    .map((file) => file.path)
    .filter((filePath) => filePath.startsWith("src/"))
    .slice(0, 12);

  const lines = ["."];

  for (const file of topLevel) {
    lines.push(`|- ${file}`);
  }

  if (srcFiles.length > 0) {
    lines.push("|- src/");
    for (const file of srcFiles) {
      lines.push(`|  |- ${file.replace(/^src\//, "")}`);
    }
  }

  return lines.join("\n");
}

function buildTroubleshooting(local: RepoAnalysis["local"]): string {
  const items = [
    "- **Install fails**: clear lockfiles and cache, then reinstall dependencies with your primary package manager.",
    "- **Environment errors**: confirm required variables are present in `.env` and in deployment secrets.",
  ];

  if (local.detected.hasDocker) {
    items.push("- **Container mismatch**: rebuild Docker image after dependency updates and verify exposed ports.");
  }

  if (local.detected.hasTests) {
    items.push("- **Test drift**: run the full test suite before opening a PR to catch interface breaks early.");
  }

  return items.join("\n");
}

function encodeBadgeValue(value: string) {
  return encodeURIComponent(value.replace(/\s+/g, "_"));
}
