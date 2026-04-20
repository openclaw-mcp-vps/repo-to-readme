import { NextResponse } from "next/server";
import { z } from "zod";

import { createJob, updateJob } from "@/lib/database";
import { analyzeRepository } from "@/lib/github";
import { buildCheckoutUrl } from "@/lib/lemonsqueezy";

const payloadSchema = z.object({
  githubUrl: z.string().url()
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { githubUrl } = payloadSchema.parse(body);

    const analysis = await analyzeRepository(githubUrl);
    const provisionalCheckoutUrl = buildCheckoutUrl("temp", githubUrl);

    const job = await createJob({
      githubUrl,
      owner: analysis.owner,
      repo: analysis.repo,
      fullName: analysis.fullName,
      checkoutUrl: provisionalCheckoutUrl,
      analysis
    });

    const checkoutUrl = buildCheckoutUrl(job.id, githubUrl);
    await updateJob(job.id, { checkoutUrl });

    return NextResponse.json({
      ok: true,
      jobId: job.id,
      checkoutUrl,
      resultUrl: `/result/${job.id}`,
      analysis: {
        fullName: analysis.fullName,
        description: analysis.description,
        stars: analysis.stars,
        forks: analysis.forks,
        languages: analysis.languages,
        detectedStack: analysis.detectedStack,
        installCommand: analysis.installCommand,
        runCommand: analysis.runCommand,
        testCommand: analysis.testCommand,
        apiCount: analysis.apiSurface.length,
        fileCount: analysis.fileCount
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please provide a valid public GitHub repository URL."
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Repository analysis failed. Please try another URL."
      },
      { status: 500 }
    );
  }
}
