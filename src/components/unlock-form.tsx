"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";

type UnlockFormProps = {
  className?: string;
};

export function UnlockForm({ className }: UnlockFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = async () => {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/access/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Unable to unlock access.");
        return;
      }

      setMessage("Access unlocked. Loading generator...");
      router.refresh();
    } catch {
      setError("Network error while unlocking access.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <label htmlFor="unlock-email" className="mb-2 block text-sm font-medium text-[#8b949e]">
        Purchased with this email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="unlock-email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          className="h-11 rounded-xl border-[#30363d] bg-[#010409] text-[#e6edf3]"
        />
        <button
          type="button"
          onClick={handleUnlock}
          disabled={loading || !email.trim()}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-[#30363d] bg-[#161b22] px-5 text-sm font-semibold text-[#e6edf3] transition-colors hover:bg-[#21262d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Checking..." : "Unlock"}
        </button>
      </div>
      {message ? <p className="mt-2 text-sm text-[#3fb950]">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-[#f85149]">{error}</p> : null}
    </div>
  );
}
