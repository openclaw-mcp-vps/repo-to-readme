import { ArrowUpRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PaymentButtonProps = {
  className?: string;
  label?: string;
};

export function PaymentButton({ className, label = "Buy Access for $5" }: PaymentButtonProps) {
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <a
      href={paymentLink ?? ""}
      target="_blank"
      rel="noreferrer"
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "h-11 rounded-xl bg-[#238636] px-6 text-white hover:bg-[#2ea043]",
        className,
      )}
      aria-disabled={!paymentLink}
      title={paymentLink ? "Open Stripe Checkout" : "Missing NEXT_PUBLIC_STRIPE_PAYMENT_LINK"}
    >
      {label}
      <ArrowUpRight className="size-4" />
    </a>
  );
}
