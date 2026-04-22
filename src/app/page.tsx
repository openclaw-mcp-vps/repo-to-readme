import Link from "next/link";
import {
  BookOpenCheck,
  Check,
  Clock3,
  FileCode2,
  FileText,
  Sparkles,
  Target,
  Wallet,
  Zap,
} from "lucide-react";

import { PaymentButton } from "@/components/payment-button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const problems = [
  {
    title: "README debt blocks launches",
    detail: "Shipping features is fast. Explaining setup, config, and API usage is what gets skipped.",
    icon: FileText,
  },
  {
    title: "CLI tooling slows non-ops teams",
    detail: "Existing repo-to-doc tools still expect local setup, prompts, and manual clean-up work.",
    icon: Clock3,
  },
  {
    title: "First impressions decide adoption",
    detail: "Developers bounce when docs are incomplete. Clear quickstart docs directly increase installs.",
    icon: Target,
  },
];

const solutionPoints = [
  {
    title: "Paste URL, get full README",
    detail: "Includes quickstart, install, configuration, API reference, examples, and troubleshooting.",
  },
  {
    title: "Repository-aware output",
    detail: "Scans structure, scripts, framework hints, and key files before generating docs.",
  },
  {
    title: "Ship-ready markdown",
    detail: "Copy, preview, and download immediately for your repository root.",
  },
];

const faqs = [
  {
    question: "What repositories are supported?",
    answer:
      "Public GitHub repositories work out of the box. Private repositories can be supported by adding a GitHub token server-side.",
  },
  {
    question: "How does payment and access work?",
    answer:
      "Checkout happens on Stripe hosted checkout. After purchase, the webhook records the paying email and you unlock the tool with that email. Access is stored in an HttpOnly cookie.",
  },
  {
    question: "Do you store my generated README?",
    answer:
      "Generated output is returned directly to your session. Purchase records only store the minimum data needed to unlock paid access.",
  },
  {
    question: "Is this better than writing docs manually?",
    answer:
      "For most repos, yes: it gives you a structured baseline in under a minute. You can then tweak tone and project-specific details before merging.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="bg-[#1f6feb]/20 text-[#58a6ff]">
              <Sparkles className="mr-1 size-3" />
              developer-docs
            </Badge>
            <Badge variant="secondary" className="bg-[#2ea043]/20 text-[#3fb950]">
              <Wallet className="mr-1 size-3" />
              $5 one-time access
            </Badge>
          </div>

          <div className="max-w-4xl space-y-4">
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-[#f0f6fc] sm:text-5xl lg:text-6xl">
              Repo-to-README: paste any GitHub URL and get a perfect README in 60 seconds.
            </h1>
            <p className="max-w-3xl text-lg text-[#8b949e] sm:text-xl">
              Built for solo developers and small product teams who need launch-quality docs now, not after a weekend of cleanup.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <PaymentButton label="Buy and Start Generating" className="w-full sm:w-auto" />
            <Link
              href="/tool"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#30363d] px-6 text-sm font-semibold text-[#e6edf3] transition-colors hover:bg-[#161b22]"
            >
              Open Tool Workspace
            </Link>
          </div>

          <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]/70 backdrop-blur">
            <CardContent className="grid gap-4 py-6 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#8b949e]">Step 1</p>
                <p className="mt-1 font-medium text-[#e6edf3]">Paste repository URL</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#8b949e]">Step 2</p>
                <p className="mt-1 font-medium text-[#e6edf3]">AI maps codebase and scripts</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#8b949e]">Step 3</p>
                <p className="mt-1 font-medium text-[#e6edf3]">Download production README</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="problem" className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-3xl font-semibold text-[#f0f6fc]">The problem worth paying to remove</h2>
            <p className="mt-3 text-[#8b949e]">
              Developers know documentation is important. They also know writing it from scratch steals momentum from product work.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {problems.map((problem) => (
              <Card key={problem.title} className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-[#e6edf3]">
                    <problem.icon className="size-5 text-[#58a6ff]" />
                    {problem.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[#8b949e]">{problem.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="solution" className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <h2 className="text-3xl font-semibold text-[#f0f6fc]">What you get</h2>
            <p className="mt-3 text-[#8b949e]">
              Repo-to-README combines repo analysis with AI generation so the first draft is already useful to engineers.
            </p>
            <div className="mt-6 space-y-4">
              {solutionPoints.map((point) => (
                <div key={point.title} className="rounded-xl border border-[#30363d] bg-[#0d1117] p-4">
                  <p className="font-medium text-[#e6edf3]">{point.title}</p>
                  <p className="mt-1 text-sm text-[#8b949e]">{point.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <Card className="rounded-2xl border border-[#30363d] bg-[#0d1117]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#e6edf3]">
                <Zap className="size-5 text-[#3fb950]" />
                Output quality checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[#c9d1d9]">
              <p className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#3fb950]" />
                Real install + run commands inferred from project structure.
              </p>
              <p className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#3fb950]" />
                API section generated from discovered route/controller patterns.
              </p>
              <p className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#3fb950]" />
                Troubleshooting and deployment guidance included by default.
              </p>
              <p className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#3fb950]" />
                Downloadable markdown ready for `README.md` commit.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="pricing" className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <Card className="rounded-2xl border border-[#1f6feb] bg-[#0d1117] shadow-[0_0_0_1px_rgba(31,111,235,0.35)]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#f0f6fc]">Simple pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-5 text-[#8b949e]">
                One checkout, immediate access. Built for dev teams that care about shipping docs without tooling overhead.
              </p>
              <div className="mb-6 flex items-end gap-2">
                <span className="text-4xl font-semibold text-[#f0f6fc]">$5</span>
                <span className="pb-1 text-sm text-[#8b949e]">one-time / month</span>
              </div>
              <ul className="space-y-2 text-sm text-[#c9d1d9]">
                <li className="flex items-start gap-2">
                  <FileCode2 className="mt-0.5 size-4 text-[#58a6ff]" />
                  Analyze public GitHub repos
                </li>
                <li className="flex items-start gap-2">
                  <BookOpenCheck className="mt-0.5 size-4 text-[#58a6ff]" />
                  AI README with badges, setup, API, examples
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 text-[#3fb950]" />
                  Instant preview + markdown download
                </li>
              </ul>
              <PaymentButton className="mt-6 w-full" label="Buy Access" />
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="faq" className="px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <h2 className="text-3xl font-semibold text-[#f0f6fc]">FAQ</h2>
          <Accordion className="mt-4 rounded-2xl border border-[#30363d] bg-[#0d1117] px-4 py-2">
            {faqs.map((faq, index) => (
              <AccordionItem value={`faq-${index}`} key={faq.question}>
                <AccordionTrigger className="text-[#e6edf3]">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-[#8b949e]">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </main>
  );
}
