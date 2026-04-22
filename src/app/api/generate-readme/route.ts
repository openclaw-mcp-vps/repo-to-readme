import { NextRequest, NextResponse } from "next/server";

import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access";
import { generateReadme } from "@/lib/ai";
import type { RepoAnalysis } from "@/types/repo";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const access = verifyAccessToken(accessToken);

  if (!access) {
    return NextResponse.json(
      { error: "Purchase required. Unlock access after checkout to generate README files." },
      { status: 402 },
    );
  }

  try {
    const body = (await request.json()) as { analysis?: RepoAnalysis };

    if (!body.analysis) {
      return NextResponse.json({ error: "Missing repository analysis payload." }, { status: 400 });
    }

    const result = await generateReadme(body.analysis);

    return NextResponse.json({
      ...result,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "README generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
