import Link from "next/link";
import { cookies } from "next/headers";
import { Shield, ShieldCheck } from "lucide-react";

import { PaymentButton } from "@/components/payment-button";
import { ToolClient } from "@/components/tool-client";
import { UnlockForm } from "@/components/unlock-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access";

export const metadata = {
  title: "Tool Workspace",
  description: "Analyze GitHub repositories and generate production-grade README documentation.",
};

export default async function ToolPage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const access = verifyAccessToken(accessToken);

  if (!access) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <Card className="w-full rounded-2xl border border-[#30363d] bg-[#0d1117]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-[#f0f6fc]">
              <Shield className="size-6 text-[#58a6ff]" />
              Tool Access Is Locked
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-[#8b949e]">
              This workspace is paywalled. Purchase once through Stripe, then unlock using the same checkout email.
            </p>

            <div className="rounded-xl border border-[#30363d] bg-[#010409] p-4">
              <p className="text-sm font-semibold text-[#e6edf3]">Unlock steps</p>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-[#8b949e]">
                <li>Click the buy button and complete checkout on Stripe.</li>
                <li>Wait for the Stripe webhook to confirm the purchase.</li>
                <li>Enter your checkout email below to enable access cookie.</li>
              </ol>
            </div>

            <PaymentButton className="w-full" label="Buy Access for $5" />
            <UnlockForm />

            <Link href="/" className="inline-flex text-sm text-[#58a6ff] hover:underline">
              Back to landing page
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-6">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#8b949e]">Repo-to-README</p>
          <h1 className="text-2xl font-semibold text-[#f0f6fc]">Generator Workspace</h1>
        </div>
        <p className="flex items-center gap-2 text-sm text-[#3fb950]">
          <ShieldCheck className="size-4" />
          Access granted
        </p>
      </div>
      <ToolClient email={access.email} />
    </main>
  );
}
