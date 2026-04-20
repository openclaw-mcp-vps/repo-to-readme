import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import { getJobById, updateJob } from "@/lib/database";
import { generateReadme } from "@/lib/ai";

const ACCESS_COOKIE = "rtr_access_jobs";

const payloadSchema = z.object({
  id: z.string().uuid()
});

function decodeCookie(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function encodeCookie(entries: string[]) {
  return Array.from(new Set(entries)).join(",");
}

async function handleGenerate(id: string) {
  const job = await getJobById(id);

  if (!job) {
    return NextResponse.json({ ok: false, error: "Job not found." }, { status: 404 });
  }

  const cookieStore = await cookies();
  const hasCookieAccess = decodeCookie(cookieStore.get(ACCESS_COOKIE)?.value).includes(id);
  const hasAccess = job.paid || hasCookieAccess;

  if (!hasAccess) {
    return NextResponse.json(
      {
        ok: false,
        error: "Payment required before README generation.",
        checkoutUrl: job.checkoutUrl
      },
      { status: 402 }
    );
  }

  if (!job.analysis) {
    return NextResponse.json(
      {
        ok: false,
        error: "Repository analysis missing. Please start from the homepage."
      },
      { status: 409 }
    );
  }

  const markdown =
    job.readme ||
    (await generateReadme({
      githubUrl: job.githubUrl,
      analysis: job.analysis
    }));

  if (!job.readme) {
    await updateJob(id, {
      readme: markdown,
      status: "completed"
    });
  }

  const existing = decodeCookie(cookieStore.get(ACCESS_COOKIE)?.value);
  const response = NextResponse.json({
    ok: true,
    id,
    readme: markdown,
    generatedAt: new Date().toISOString(),
    fullName: job.fullName
  });

  response.cookies.set({
    name: ACCESS_COOKIE,
    value: encodeCookie([...existing, id]),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id } = payloadSchema.parse(body);
    return await handleGenerate(id);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Request must include a valid job id."
      },
      { status: 400 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing id query param."
      },
      { status: 400 }
    );
  }

  try {
    const parsed = payloadSchema.parse({ id });
    return await handleGenerate(parsed.id);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid id query param."
      },
      { status: 400 }
    );
  }
}
