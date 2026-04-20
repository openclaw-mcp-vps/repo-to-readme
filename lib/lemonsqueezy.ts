import crypto from "crypto";

const CHECKOUT_BASE = "https://checkout.lemonsqueezy.com/buy";

function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function getProductCheckoutPath() {
  const productId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID;
  if (!productId) {
    throw new Error("NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID is not configured.");
  }

  return `${CHECKOUT_BASE}/${productId}`;
}

export function buildCheckoutUrl(jobId: string, githubUrl: string): string {
  const explicitCheckout = process.env.LEMON_SQUEEZY_CHECKOUT_URL;
  const baseUrl = explicitCheckout || getProductCheckoutPath();
  const checkoutUrl = new URL(baseUrl);

  checkoutUrl.searchParams.set("checkout[custom][job_id]", jobId);
  checkoutUrl.searchParams.set("checkout[custom][github_url]", githubUrl);
  checkoutUrl.searchParams.set("checkout[success_url]", `${getSiteUrl()}/result/${jobId}`);
  checkoutUrl.searchParams.set("checkout[media]", "0");

  return checkoutUrl.toString();
}

export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

  if (!secret) {
    return true;
  }

  if (!signature) {
    return false;
  }

  const normalizedSignature = signature.replace(/^sha256=/i, "").trim();
  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  if (digest.length !== normalizedSignature.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(normalizedSignature));
}

export function extractJobIdFromWebhook(payload: unknown): string | null {
  const candidates = [
    (payload as { meta?: { custom_data?: { job_id?: string } } })?.meta?.custom_data?.job_id,
    (payload as { data?: { attributes?: { custom_data?: { job_id?: string } } } })?.data?.attributes
      ?.custom_data?.job_id,
    (payload as { data?: { attributes?: { first_order_item?: { custom_data?: { job_id?: string } } } } })
      ?.data?.attributes?.first_order_item?.custom_data?.job_id
  ];

  return candidates.find((candidate): candidate is string => typeof candidate === "string") ?? null;
}

export function extractWebhookEventName(payload: unknown): string {
  return (
    (payload as { meta?: { event_name?: string } })?.meta?.event_name ||
    (payload as { data?: { type?: string } })?.data?.type ||
    "unknown"
  );
}

export function extractOrderId(payload: unknown): string {
  const maybe =
    (payload as { data?: { id?: string } })?.data?.id ||
    (payload as { meta?: { custom_data?: { order_id?: string } } })?.meta?.custom_data?.order_id;

  return typeof maybe === "string" ? maybe : "unknown";
}
