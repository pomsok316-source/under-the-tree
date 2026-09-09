"use client";

import { useState } from "react";

export default function CopyableLink({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "warning";
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable; user can still select the text manually
    }
  }

  return (
    <div
      className={`rounded-xl border p-3 backdrop-blur-sm ${
        tone === "warning"
          ? "border-[var(--gold)]/70 bg-[var(--gold)]/10"
          : "border-white/15 bg-white/5"
      }`}
    >
      <p
        className={`mb-1 text-xs font-semibold ${
          tone === "warning" ? "text-[var(--gold)]" : "text-[var(--snow)]/70"
        }`}
      >
        {label}
      </p>
      <div className="flex items-center gap-2">
        <input
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 truncate rounded-lg border border-white/15 bg-white/10 px-2 py-1.5 text-sm text-[var(--snow)]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-sm font-medium text-[var(--night-sky-dark)] transition hover:brightness-110"
        >
          {copied ? "복사됨!" : "복사"}
        </button>
      </div>
    </div>
  );
}
