"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clipboard, Download, LoaderCircle, LogOut } from "lucide-react";

import { ReadmePreview } from "@/components/readme-preview";
import { URLInput } from "@/components/url-input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { RepoAnalysis } from "@/types/repo";

type GenerateResponse = {
  readme: string;
  model: string;
  fallback: boolean;
  generatedAt: string;
};

export function ToolClient({ email }: { email: string }) {
  const router = useRouter();

  const [repoUrl, setRepoUrl] = useState("");
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [readme, setReadme] = useState("");
  const [meta, setMeta] = useState<GenerateResponse | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const repositorySummary = useMemo(() => {
    if (!analysis) {
      return null;
    }

    return {
      fullName: analysis.repository.fullName,
      stars: analysis.repository.stars,
      languages: Object.keys(analysis.repository.languages).slice(0, 4),
      fileCount: analysis.local.metrics.fileCount,
      lineEstimate: analysis.local.metrics.lineEstimate,
      frameworks: analysis.local.detected.frameworks,
    };
  }, [analysis]);

  const handleGenerate = async () => {
    setError(null);
    setCopyMessage(null);
    setIsWorking(true);

    try {
      const analyzeResponse = await fetch("/api/analyze-repo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ repoUrl }),
      });

      const analyzePayload = (await analyzeResponse.json()) as {
        analysis?: RepoAnalysis;
        error?: string;
      };

      if (!analyzeResponse.ok || !analyzePayload.analysis) {
        throw new Error(analyzePayload.error ?? "Failed to analyze repository.");
      }

      setAnalysis(analyzePayload.analysis);

      const generateResponse = await fetch("/api/generate-readme", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ analysis: analyzePayload.analysis }),
      });

      const generatePayload = (await generateResponse.json()) as Partial<GenerateResponse> & {
        error?: string;
      };

      if (!generateResponse.ok || !generatePayload.readme || !generatePayload.model || !generatePayload.generatedAt) {
        throw new Error(generatePayload.error ?? "Failed to generate README.");
      }

      const generatedResult: GenerateResponse = {
        readme: generatePayload.readme,
        model: generatePayload.model,
        fallback: Boolean(generatePayload.fallback),
        generatedAt: generatePayload.generatedAt,
      };

      setMeta(generatedResult);
      setReadme(generatedResult.readme);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unexpected error during generation.");
    } finally {
      setIsWorking(false);
    }
  };

  const handleDownload = () => {
    if (!readme || !analysis) {
      return;
    }

    const blob = new Blob([readme], { type: "text/markdown;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `${analysis.repository.name}-README.md`;
    anchor.click();

    URL.revokeObjectURL(objectUrl);
  };

  const handleCopy = async () => {
    if (!readme) {
      return;
    }

    await navigator.clipboard.writeText(readme);
    setCopyMessage("Copied markdown to clipboard.");
    setTimeout(() => setCopyMessage(null), 2_500);
  };

  const handleLogout = async () => {
    await fetch("/api/access/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl text-[#e6edf3]">README Generator</CardTitle>
            <p className="mt-1 text-sm text-[#8b949e]">
              Signed in as <span className="text-[#c9d1d9]">{email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#30363d] px-3 text-sm text-[#c9d1d9] hover:bg-[#161b22]"
          >
            <LogOut className="size-4" />
            Lock tool
          </button>
        </CardHeader>
        <CardContent>
          <URLInput value={repoUrl} onChange={setRepoUrl} onSubmit={handleGenerate} disabled={isWorking} />
          <p className="mt-3 text-xs text-[#8b949e]">
            Works best on public repositories up to medium size. Private repos need a server-side GitHub token setup.
          </p>
          {error ? <p className="mt-3 text-sm text-[#f85149]">{error}</p> : null}
        </CardContent>
      </Card>

      {isWorking ? (
        <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
          <CardContent className="flex items-center gap-3 py-6 text-sm text-[#c9d1d9]">
            <LoaderCircle className="size-5 animate-spin" />
            Cloning repository, mapping structure, and writing your README...
          </CardContent>
        </Card>
      ) : null}

      {repositorySummary ? (
        <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
          <CardHeader>
            <CardTitle className="text-base text-[#e6edf3]">Repository Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="bg-[#1f6feb]/20 text-[#58a6ff]">
                {repositorySummary.fullName}
              </Badge>
              <Badge variant="secondary" className="bg-[#2ea043]/20 text-[#3fb950]">
                {repositorySummary.stars.toLocaleString()} stars
              </Badge>
              <Badge variant="secondary" className="bg-[#30363d] text-[#c9d1d9]">
                {repositorySummary.fileCount} files scanned
              </Badge>
              <Badge variant="secondary" className="bg-[#30363d] text-[#c9d1d9]">
                ~{repositorySummary.lineEstimate.toLocaleString()} lines
              </Badge>
            </div>

            <Separator className="bg-[#21262d]" />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8b949e]">Languages</p>
                <div className="flex flex-wrap gap-2">
                  {repositorySummary.languages.map((language) => (
                    <Badge key={language} variant="outline" className="border-[#30363d] text-[#c9d1d9]">
                      {language}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8b949e]">Frameworks</p>
                <div className="flex flex-wrap gap-2">
                  {(repositorySummary.frameworks.length > 0 ? repositorySummary.frameworks : ["Not inferred"])
                    .slice(0, 6)
                    .map((framework) => (
                      <Badge key={framework} variant="outline" className="border-[#30363d] text-[#c9d1d9]">
                        {framework}
                      </Badge>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {readme ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <ReadmePreview markdown={readme} />

          <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
            <CardHeader>
              <CardTitle className="text-base text-[#e6edf3]">Output</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#30363d] px-4 text-sm text-[#e6edf3] hover:bg-[#161b22]"
                >
                  <Clipboard className="size-4" />
                  Copy Markdown
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#238636] px-4 text-sm font-semibold text-white hover:bg-[#2ea043]"
                >
                  <Download className="size-4" />
                  Download
                </button>
              </div>

              {copyMessage ? <p className="text-sm text-[#3fb950]">{copyMessage}</p> : null}

              {meta ? (
                <div className="rounded-xl border border-[#21262d] bg-[#010409] p-3 text-xs text-[#8b949e]">
                  <p>Model: {meta.model}</p>
                  <p>Generated: {new Date(meta.generatedAt).toLocaleString()}</p>
                  <p>Mode: {meta.fallback ? "Deterministic fallback" : "AI-assisted"}</p>
                </div>
              ) : null}

              <textarea
                readOnly
                value={readme}
                className="h-[460px] w-full resize-none rounded-xl border border-[#21262d] bg-[#010409] p-3 font-mono text-xs text-[#c9d1d9]"
              />
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
