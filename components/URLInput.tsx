"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Github, LoaderCircle, Sparkles, TriangleAlert } from "lucide-react";

import { PaymentButton } from "@/components/PaymentButton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

interface AnalysisResponse {
  ok: boolean;
  error?: string;
  jobId: string;
  checkoutUrl: string;
  resultUrl: string;
  analysis: {
    fullName: string;
    description: string;
    stars: number;
    forks: number;
    fileCount: number;
    apiCount: number;
    detectedStack: string[];
    languages: Array<{ name: string; bytes: number }>;
    installCommand: string;
    runCommand: string;
  };
}

export function URLInput() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ githubUrl: url })
      });

      const data = (await response.json()) as AnalysisResponse;

      if (!response.ok || !data.ok) {
        setError(data.error || "Could not analyze this repository.");
        setResult(null);
        return;
      }

      setResult(data);
    } catch {
      setError("Network error while analyzing repository.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full border-[#3b4e63] bg-[#101822]">
      <CardHeader>
        <CardTitle className="text-xl">Generate your README</CardTitle>
        <CardDescription>
          Paste a public GitHub repository URL to get a complete docs package in one pass.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3">
          <label htmlFor="github-url" className="text-sm font-medium text-[#c8d7e8]">
            GitHub repository URL
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Github className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f96b1]" />
              <input
                id="github-url"
                type="url"
                required
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://github.com/owner/repository"
                className="h-11 w-full rounded-md border border-[#2c3a4a] bg-[#0d1117] pl-9 pr-3 text-sm text-[#e6edf3] placeholder:text-[#6f849d] focus:border-[#58a6ff] focus:outline-none"
              />
            </div>
            <Button type="submit" disabled={loading} className="min-w-36">
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Analyzing
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Analyze
                </>
              )}
            </Button>
          </div>
        </form>

        {error ? (
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#f39ba5]">
            <TriangleAlert className="h-4 w-4" />
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="mt-5 space-y-4 rounded-xl border border-[#2c3a4a] bg-[#0d141e] p-4">
            <div>
              <h3 className="text-base font-semibold text-[#e6edf3]">{result.analysis.fullName}</h3>
              <p className="mt-1 text-sm text-[#9eb1c9]">
                {result.analysis.description || "No repository description provided."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm text-[#d6e2ef]">
              <p>⭐ {result.analysis.stars.toLocaleString()} stars</p>
              <p>🍴 {result.analysis.forks.toLocaleString()} forks</p>
              <p>📁 {result.analysis.fileCount.toLocaleString()} files scanned</p>
              <p>🔌 {result.analysis.apiCount} API files detected</p>
            </div>

            <div className="space-y-1 text-sm text-[#c8d7e8]">
              <p>
                <span className="text-[#9eb1c9]">Stack:</span>{" "}
                {result.analysis.detectedStack.join(", ") || "Not detected"}
              </p>
              <p>
                <span className="text-[#9eb1c9]">Install:</span> <code>{result.analysis.installCommand}</code>
              </p>
              <p>
                <span className="text-[#9eb1c9]">Run:</span> <code>{result.analysis.runCommand}</code>
              </p>
            </div>

            <PaymentButton checkoutUrl={result.checkoutUrl} label="Pay $5 and unlock README" />
            <Link
              href={result.resultUrl}
              className="inline-flex items-center gap-1.5 text-sm text-[#58a6ff] hover:text-[#77b7ff]"
            >
              Open result page
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="text-xs text-[#7f96b1]">
        Your repository metadata is analyzed immediately. README content unlocks only after payment.
      </CardFooter>
    </Card>
  );
}
