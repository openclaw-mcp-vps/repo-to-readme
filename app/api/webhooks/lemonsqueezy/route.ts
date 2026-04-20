import { NextResponse } from "next/server";

import { appendWebhookEvent, markJobPaid } from "@/lib/database";
import {
  extractJobIdFromWebhook,
  extractOrderId,
  extractWebhookEventName,
  verifyWebhookSignature
} from "@/lib/lemonsqueezy";

const PAYMENT_EVENTS = new Set([
  "order_created",
  "order_paid",
  "subscription_payment_success",
  "subscription_created"
]);

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature") ?? request.headers.get("X-Signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ ok: false, error: "Invalid webhook signature." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const eventName = extractWebhookEventName(payload);
  const orderId = extractOrderId(payload);
  const jobId = extractJobIdFromWebhook(payload);

  await appendWebhookEvent({ eventName, orderId, jobId, payload });

  if (jobId && PAYMENT_EVENTS.has(eventName)) {
    await markJobPaid({
      jobId,
      eventName,
      orderId
    });
  }

  return NextResponse.json({ ok: true });
}
