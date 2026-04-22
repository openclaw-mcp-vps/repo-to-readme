"use client";

import { FormEvent } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type UrlInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  className?: string;
};

export function URLInput({ value, onChange, onSubmit, disabled, className }: UrlInputProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className={cn("flex flex-col gap-3 sm:flex-row", className)} onSubmit={handleSubmit}>
      <Input
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://github.com/owner/repo"
        className="h-11 rounded-xl border-[#30363d] bg-[#0d1117] text-base text-[#e6edf3]"
      />
      <button
        type="submit"
        disabled={disabled}
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#238636] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2ea043] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {disabled ? "Working..." : "Generate README"}
      </button>
    </form>
  );
}
