import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access";
import { fetchRepositoryMetadata, parseGitHubUrl } from "@/lib/github";
import { analyzeRepository } from "@/utils/repo-analyzer";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const access = verifyAccessToken(accessToken);

  if (!access) {
    return NextResponse.json(
      { error: "Purchase required. Unlock access after checkout to analyze repositories." },
      { status: 402 },
    );
  }

  try {
    const body = (await request.json()) as { repoUrl?: string };
    const repoUrl = body.repoUrl?.trim();

    if (!repoUrl) {
      return NextResponse.json({ error: "Provide a GitHub repository URL." }, { status: 400 });
    }

    const parsed = parseGitHubUrl(repoUrl);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid GitHub URL. Use format https://github.com/owner/repository" },
        { status: 400 },
      );
    }

    const [metadata, local] = await Promise.all([
      fetchRepositoryMetadata(parsed.owner, parsed.name),
      analyzeRepository(parsed),
    ]);

    return NextResponse.json({
      analysis: {
        repository: {
          ...parsed,
          ...metadata,
        },
        local,
        analyzedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Repository analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
