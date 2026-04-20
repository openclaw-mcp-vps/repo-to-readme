import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ResultClient } from "@/components/ResultClient";
import { getJobById } from "@/lib/database";

export const dynamic = "force-dynamic";

interface ResultPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ResultPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    return {
      title: "Result Not Found"
    };
  }

  return {
    title: `README for ${job.fullName}`,
    description: `Generated README output for ${job.fullName}`,
    alternates: {
      canonical: `/result/${id}`
    }
  };
}

export default async function ResultPage({ params }: ResultPageProps) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold">Your README Result</h1>
        <p className="text-[#9eb1c9]">
          Repository: <span className="font-medium text-[#e6edf3]">{job.fullName}</span>
        </p>
      </header>

      <ResultClient
        id={job.id}
        fullName={job.fullName}
        checkoutUrl={job.checkoutUrl}
        paid={job.paid}
        initialReadme={job.readme ?? null}
      />
    </main>
  );
}
