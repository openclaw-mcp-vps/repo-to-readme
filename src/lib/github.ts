import { Octokit } from "@octokit/rest";

import type { ParsedRepository, RepositoryMetadata } from "@/types/repo";

const GITHUB_HTTPS_REGEX = /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s#?]+).*$/i;
const GITHUB_SSH_REGEX = /^git@github\.com:([^/\s]+)\/([^/\s#?]+?)(?:\.git)?$/i;

export function parseGitHubUrl(input: string): ParsedRepository | null {
  const candidate = input.trim();
  if (!candidate) {
    return null;
  }

  let owner = "";
  let name = "";

  const httpsMatch = candidate.match(GITHUB_HTTPS_REGEX);
  const sshMatch = candidate.match(GITHUB_SSH_REGEX);

  if (httpsMatch) {
    owner = httpsMatch[1];
    name = httpsMatch[2];
  } else if (sshMatch) {
    owner = sshMatch[1];
    name = sshMatch[2];
  } else {
    return null;
  }

  const normalizedName = name.replace(/\.git$/i, "").replace(/\/$/, "");
  if (!owner || !normalizedName) {
    return null;
  }

  const fullName = `${owner}/${normalizedName}`;

  return {
    owner,
    name: normalizedName,
    fullName,
    cloneUrl: `https://github.com/${fullName}.git`,
    htmlUrl: `https://github.com/${fullName}`,
  };
}

function createGitHubClient() {
  const token = process.env.GITHUB_TOKEN;
  return new Octokit(token ? { auth: token } : undefined);
}

export async function fetchRepositoryMetadata(
  owner: string,
  repo: string,
): Promise<RepositoryMetadata> {
  const octokit = createGitHubClient();

  const [{ data: repository }, { data: languages }] = await Promise.all([
    octokit.repos.get({ owner, repo }),
    octokit.repos.listLanguages({ owner, repo }),
  ]);

  return {
    defaultBranch: repository.default_branch,
    description: repository.description ?? "",
    stars: repository.stargazers_count,
    forks: repository.forks_count,
    openIssues: repository.open_issues_count,
    topics: repository.topics ?? [],
    license: repository.license?.spdx_id ?? null,
    primaryLanguage: repository.language,
    homepage: repository.homepage,
    languages,
  };
}
