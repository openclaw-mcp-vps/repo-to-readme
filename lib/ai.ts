import OpenAI from "openai";

import type { RepositoryAnalysis } from "@/lib/github";

export interface ReadmeRequest {
  githubUrl: string;
  analysis: RepositoryAnalysis;
}

function buildFallbackReadme({ githubUrl, analysis }: ReadmeRequest): string {
  const languageList =
    analysis.languages.length > 0
      ? analysis.languages.map((lang) => lang.name).join(", ")
      : "Not detected";

  const topics = analysis.topics.length > 0 ? analysis.topics.join(", ") : "No topics listed";

  const apiSection =
    analysis.apiSurface.length > 0
      ? analysis.apiSurface.map((api) => `- \`${api}\``).join("\n")
      : "- No explicit API routes were detected in the repository tree.";

  const dependencySection =
    analysis.dependencyHighlights.length > 0
      ? analysis.dependencyHighlights.slice(0, 12).map((dep) => `- \`${dep}\``).join("\n")
      : "- No package manifest dependencies were available.";

  const stack =
    analysis.detectedStack.length > 0 ? analysis.detectedStack.join(", ") : "Stack detection unavailable";

  const badges = [
    `![GitHub stars](https://img.shields.io/github/stars/${analysis.fullName}?style=for-the-badge)`,
    `![GitHub forks](https://img.shields.io/github/forks/${analysis.fullName}?style=for-the-badge)`,
    `![GitHub last commit](https://img.shields.io/github/last-commit/${analysis.fullName}?style=for-the-badge)`
  ].join("\n");

  return `# ${analysis.repo}

${badges}

> Auto-generated README from **Repo-to-README** for [${analysis.fullName}](${githubUrl})

## Overview

${analysis.description || `${analysis.repo} is an actively maintained repository with ${analysis.fileCount} tracked files.`}

## Why This Project Matters

- **Repository:** ${analysis.fullName}
- **Primary Stack:** ${stack}
- **Languages:** ${languageList}
- **Topics:** ${topics}
- **License:** ${analysis.license}

## Features

- Source tree includes **${analysis.fileCount} files** across directories like ${analysis.topLevelDirectories
    .slice(0, 6)
    .join(", ") || "project root"}.
- Default branch: **${analysis.defaultBranch}**
- Community signals: **${analysis.stars} stars**, **${analysis.forks} forks**, **${analysis.openIssues} open issues**

## Quickstart

### Prerequisites

- Git
- ${analysis.detectedStack.includes("Node.js") ? "Node.js 18+" : "Runtime required by this project"}

### Installation

\`\`\`bash
git clone ${githubUrl}
cd ${analysis.repo}
${analysis.installCommand}
\`\`\`

### Run Locally

\`\`\`bash
${analysis.runCommand}
\`\`\`

### Run Tests

\`\`\`bash
${analysis.testCommand}
\`\`\`

## API Reference

${apiSection}

## Dependency Highlights

${dependencySection}

## Usage Examples

### Development workflow

\`\`\`bash
# Start the app
${analysis.runCommand}

# Validate tests before pushing
${analysis.testCommand}
\`\`\`

### Repository inspection

\`\`\`bash
# List important files quickly
ls -la
\`\`\`

## Project Structure

${analysis.notableFiles.slice(0, 24).map((file) => `- \`${file}\``).join("\n")}

## Deployment Notes

1. Build in CI before release.
2. Keep environment variables documented.
3. Add release notes and changelog entries for each production update.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Add tests for behavioral changes.
4. Open a pull request with a clear implementation summary.

## License

This project is distributed under: **${analysis.license}**.
`;
}

function buildPrompt({ githubUrl, analysis }: ReadmeRequest) {
  const languageBlock = analysis.languages
    .map((language) => `${language.name}: ${language.bytes}`)
    .join("\n");

  return `You are a senior developer advocate. Generate a complete, practical README.md in GitHub markdown.

Repository URL: ${githubUrl}
Repository: ${analysis.fullName}
Description: ${analysis.description || "No description"}
Stack: ${analysis.detectedStack.join(", ") || "Unknown"}
Languages:\n${languageBlock || "Unknown"}
Top-level directories: ${analysis.topLevelDirectories.join(", ") || "Unknown"}
Install command: ${analysis.installCommand}
Run command: ${analysis.runCommand}
Test command: ${analysis.testCommand}
License: ${analysis.license}
Detected API files:\n${analysis.apiSurface.join("\n") || "None detected"}
Notable files sample:\n${analysis.notableFiles.slice(0, 80).join("\n")}
Dependencies sample:\n${analysis.dependencyHighlights.slice(0, 30).join("\n")}

README requirements:
- Strong title and one-line value proposition.
- Include badges for stars, forks, license, last commit.
- Include: Overview, Features, Quickstart, Installation, Configuration, API Reference, Usage Examples, Development, Testing, Deployment, Contributing, License.
- If API is detected, document endpoint patterns and expected request/response examples.
- If exact details are uncertain, be explicit and provide safe assumptions without hallucinating specific function names.
- Keep it concise but production-ready.
- Output markdown only, no extra commentary.`;
}

export async function generateReadme(request: ReadmeRequest): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return buildFallbackReadme(request);
  }

  try {
    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You generate highly practical, accurate README.md files for software repositories."
        },
        {
          role: "user",
          content: buildPrompt(request)
        }
      ],
      temperature: 0.3
    });

    const markdown = response.output_text.trim();

    if (!markdown.startsWith("#")) {
      return buildFallbackReadme(request);
    }

    return markdown;
  } catch {
    return buildFallbackReadme(request);
  }
}
