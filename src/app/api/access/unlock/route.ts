import { NextRequest, NextResponse } from "next/server";

import {
  ACCESS_COOKIE_MAX_AGE_SECONDS,
  ACCESS_COOKIE_NAME,
  createAccessToken,
  normalizeEmail,
} from "@/lib/access";
import { hasPurchased } from "@/lib/purchase-store";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };

    if (!body.email) {
      return NextResponse.json({ error: "Purchase email is required." }, { status: 400 });
    }

    const email = normalizeEmail(body.email);
    const paid = await hasPurchased(email);

    if (!paid) {
      return NextResponse.json(
        {
          error:
            "No completed purchase found for that email yet. If you just paid, wait a few seconds and try again.",
        },
        { status: 403 },
      );
    }

    const token = createAccessToken(email);
    const response = NextResponse.json({ success: true });

    response.cookies.set({
      name: ACCESS_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_COOKIE_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Access unlock failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
