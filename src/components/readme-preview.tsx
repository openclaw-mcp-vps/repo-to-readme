"use client";

import { useEffect, useMemo, useRef } from "react";

import { marked } from "marked";
import Prism from "prismjs";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-json";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-typescript";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ReadmePreviewProps = {
  markdown: string;
};

export function ReadmePreview({ markdown }: ReadmePreviewProps) {
  const previewRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => {
    return marked.parse(markdown, {
      gfm: true,
      breaks: false,
    }) as string;
  }, [markdown]);

  useEffect(() => {
    if (previewRef.current) {
      Prism.highlightAllUnder(previewRef.current);
    }
  }, [html]);

  return (
    <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
      <CardHeader>
        <CardTitle className="text-base text-[#e6edf3]">README Preview</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={previewRef}
          className="markdown-preview max-h-[70vh] overflow-auto rounded-xl border border-[#21262d] bg-[#010409] p-6"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </CardContent>
    </Card>
  );
}
