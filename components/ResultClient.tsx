"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Lock, Sparkles, TriangleAlert } from "lucide-react";

import { PaymentButton } from "@/components/PaymentButton";
import { ReadmePreview } from "@/components/ReadmePreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultClientProps {
  id: string;
  fullName: string;
  checkoutUrl: string;
  paid: boolean;
  initialReadme: string | null;
}

interface GenerateResponse {
  ok: boolean;
  readme?: string;
  error?: string;
  checkoutUrl?: string;
}

export function ResultClient({ id, fullName, checkoutUrl, paid, initialReadme }: ResultClientProps) {
  const [readme, setReadme] = useState<string | null>(initialReadme);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresPayment, setRequiresPayment] = useState(!paid && !initialReadme);

  const generate = useCallback(async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-readme", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ id })
      });

      const data = (await response.json()) as GenerateResponse;

      if (!response.ok) {
        if (response.status === 402) {
          setRequiresPayment(true);
          setError("Payment is required to unlock your README.");
          return;
        }

        setError(data.error || "README generation failed.");
        return;
      }

      setRequiresPayment(false);
      setReadme(data.readme ?? null);
    } catch {
      setError("Network error while generating README.");
    } finally {
      setIsGenerating(false);
    }
  }, [id]);

  useEffect(() => {
    if (initialReadme) {
      return;
    }

    if (paid) {
      void generate();
    }
  }, [generate, initialReadme, paid]);

  if (readme) {
    return (
      <section className="space-y-4">
        <div className="rounded-xl border border-[#2c3a4a] bg-[#121a24] p-4 text-sm text-[#9eb1c9]">
          Generated for <span className="font-semibold text-[#e6edf3]">{fullName}</span>
        </div>
        <ReadmePreview repositoryName={fullName} markdown={readme} />
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">README Generation</CardTitle>
          <CardDescription>
            Repository: <span className="font-medium text-[#e6edf3]">{fullName}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {requiresPayment ? (
            <div className="space-y-4 rounded-xl border border-[#2c3a4a] bg-[#0f1823] p-4">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#d8e6f5]">
                <Lock className="h-4 w-4 text-[#58a6ff]" />
                Unlock this repository for $5 to generate the full README.
              </p>
              <PaymentButton checkoutUrl={checkoutUrl} />
              <p className="text-xs text-[#9eb1c9]">
                After payment, click "I already paid" below to refresh access instantly.
              </p>
              <Button variant="outline" onClick={generate} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" /> Checking payment...
                  </>
                ) : (
                  "I already paid"
                )}
              </Button>
            </div>
          ) : (
            <Button onClick={generate} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Generating README...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Generate README Now
                </>
              )}
            </Button>
          )}

          {error ? (
            <p className="inline-flex items-center gap-2 text-sm text-[#f39ba5]">
              <TriangleAlert className="h-4 w-4" />
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
