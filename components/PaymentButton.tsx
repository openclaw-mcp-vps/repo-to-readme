"use client";

import { useEffect } from "react";
import { LemonSqueezy } from "@lemonsqueezy/lemonsqueezy.js";
import { LockKeyhole } from "lucide-react";

import { cn } from "@/lib/utils";

interface PaymentButtonProps {
  checkoutUrl: string;
  label?: string;
  className?: string;
}

type LemonSqueezySetupType = {
  Setup?: (options?: {
    eventHandler?: (event: {
      event: string;
      data?: {
        custom?: {
          [key: string]: string;
        };
      };
    }) => void;
  }) => void;
};

export function PaymentButton({
  checkoutUrl,
  label = "Unlock README for $5",
  className
}: PaymentButtonProps) {
  useEffect(() => {
    (LemonSqueezy as LemonSqueezySetupType).Setup?.();
  }, []);

  return (
    <a
      href={checkoutUrl}
      className={cn(
        "lemonsqueezy-button inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#2f81f7] px-4 text-sm font-semibold text-white transition hover:bg-[#1f6feb]",
        className
      )}
      data-ls-modal="true"
      data-ls-theme="dark"
      aria-label={label}
    >
      <LockKeyhole className="h-4 w-4" />
      {label}
    </a>
  );
}
