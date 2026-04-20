"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ReadmePreviewProps {
  repositoryName: string;
  markdown: string;
}

export function ReadmePreview({ repositoryName, markdown }: ReadmePreviewProps) {
  const [copied, setCopied] = useState(false);

  const fileName = useMemo(() => {
    const safeName = repositoryName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    return `${safeName || "project"}-README.md`;
  }, [repositoryName]);

  async function copyToClipboard() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function downloadMarkdown() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-lg">Generated README</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyToClipboard}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button onClick={downloadMarkdown}>
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <article className="markdown max-h-[70vh] overflow-y-auto rounded-xl border border-[#2c3a4a] bg-[#0f151d] p-5 text-sm leading-relaxed">
          <ReactMarkdown>{markdown}</ReactMarkdown>
        </article>
      </CardContent>
    </Card>
  );
}
