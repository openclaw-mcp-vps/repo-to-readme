import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  Code2,
  FileText,
  Sparkles,
  Zap
} from "lucide-react";

import { URLInput } from "@/components/URLInput";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const faqs = [
  {
    question: "How accurate is the generated README?",
    answer:
      "The generator analyzes repository metadata, file structure, detected stack, and API surface before writing docs. When OpenAI is configured, it produces richer architecture-aware sections and cleaner examples."
  },
  {
    question: "Do I need to install a CLI tool?",
    answer:
      "No setup required. Paste a GitHub link, pay once, and open your generated README in-browser."
  },
  {
    question: "What happens after payment?",
    answer:
      "Lemon Squeezy confirms purchase, your result page unlocks automatically, and a secure cookie keeps the project accessible for future edits."
  },
  {
    question: "Can this work for private repositories?",
    answer:
      "Public repositories work out of the box. Private repo support can be enabled by connecting a GitHub token server-side."
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-[#2c3a4a] bg-[#111b26]/90 px-6 py-14 sm:px-10">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#2f81f7]/20 blur-3xl" />
          <div className="absolute -right-20 top-1/2 h-72 w-72 rounded-full bg-[#4ec9b0]/10 blur-3xl" />
        </div>

        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2c3a4a] bg-[#0d1117]/70 px-3 py-1 text-xs font-semibold tracking-wide text-[#9eb1c9]">
              <Sparkles className="h-3.5 w-3.5" />
              DEV DOCS AUTOMATION
            </p>
            <h1 className="text-balance text-4xl font-bold leading-tight sm:text-5xl">
              Repo-to-README
              <span className="block text-[#58a6ff]">
                paste any GitHub URL, get a perfect README in 60 seconds
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base text-[#9eb1c9] sm:text-lg">
              Stop losing launch momentum to docs debt. We inspect your repository, infer setup steps,
              detect APIs, and generate a polished README with badges, quickstart commands, and
              runnable examples.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 text-sm text-[#c8d7e8]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2c3a4a] px-3 py-1">
                <Clock3 className="h-4 w-4 text-[#4ec9b0]" /> 60-second turnaround
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2c3a4a] px-3 py-1">
                <CircleDollarSign className="h-4 w-4 text-[#4ec9b0]" /> $5 one-time unlock
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2c3a4a] px-3 py-1">
                <BadgeCheck className="h-4 w-4 text-[#4ec9b0]" /> API + usage sections included
              </span>
            </div>
          </div>

          <URLInput />
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Code2 className="h-5 w-5 text-[#58a6ff]" /> Problem
            </CardTitle>
            <CardDescription>
              CLI-heavy generators demand local setup and manual edits, exactly when teams need speed.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c8d7e8]">
            Documentation gets postponed, onboarding slows down, and launch quality drops.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="h-5 w-5 text-[#58a6ff]" /> Solution
            </CardTitle>
            <CardDescription>
              Paste URL, pay once, and receive a production-ready README with concrete setup commands.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c8d7e8]">
            Every README includes quickstart, install, API reference, examples, and contributor guidance.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-[#58a6ff]" /> Outcome
            </CardTitle>
            <CardDescription>
              Solo devs and small teams ship documentation that converts users and contributors.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c8d7e8]">
            Better first impressions, fewer setup questions, and faster internal handoffs.
          </CardContent>
        </Card>
      </section>

      <section id="pricing" className="mt-16">
        <Card className="mx-auto max-w-2xl border-[#3a4b5e] bg-[#0f1823]">
          <CardHeader>
            <CardTitle className="text-center text-3xl font-bold">Simple pricing for fast launches</CardTitle>
            <CardDescription className="text-center text-base">
              No subscription wall. One payment per repository.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-2xl border border-[#2c3a4a] bg-[#121f2f] p-6 text-center">
              <p className="text-sm font-medium uppercase tracking-wider text-[#9eb1c9]">Repo-to-README</p>
              <p className="mt-2 text-5xl font-bold text-[#58a6ff]">$5</p>
              <p className="mt-1 text-sm text-[#9eb1c9]">one-time per repo</p>
              <ul className="mt-5 space-y-2 text-left text-sm text-[#d6e2ef]">
                <li className="inline-flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-4 w-4 text-[#4ec9b0]" />
                  Full README with setup, install, run, test, API, examples
                </li>
                <li className="inline-flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-4 w-4 text-[#4ec9b0]" />
                  Markdown preview + copy/export workflow
                </li>
                <li className="inline-flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-4 w-4 text-[#4ec9b0]" />
                  Cookie-based unlocked access for revisits
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl font-bold">FAQ</h2>
        <div className="mt-6 grid gap-4">
          {faqs.map((faq) => (
            <Card key={faq.question}>
              <CardHeader>
                <CardTitle className="text-lg">{faq.question}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">{faq.answer}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
