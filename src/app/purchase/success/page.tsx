import Link from "next/link";
import { CircleCheckBig } from "lucide-react";

import { UnlockForm } from "@/components/unlock-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Purchase Successful",
  description: "Unlock Repo-to-README access after Stripe checkout.",
};

export default function PurchaseSuccessPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full rounded-2xl border border-[#30363d] bg-[#0d1117]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl text-[#f0f6fc]">
            <CircleCheckBig className="size-6 text-[#3fb950]" />
            Payment Received
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-[#8b949e]">
            Checkout completed. Enter the same purchase email below to activate your access cookie.
          </p>
          <UnlockForm />
          <Link href="/tool" className="inline-flex text-sm text-[#58a6ff] hover:underline">
            Go to workspace
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
