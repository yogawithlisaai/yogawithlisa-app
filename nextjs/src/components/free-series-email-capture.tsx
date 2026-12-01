"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/fetch-json";

const DISMISSED_KEY = "ywl_free_series_lead_dismissed";

/**
 * Low-friction, skippable email capture shown above the free Grounded Mornings series — the
 * series itself stays sign-in-free, this just gives viewers who'd otherwise leave with no trace
 * a way to be invited back. Hides itself (via localStorage) once submitted or dismissed so it
 * never nags a returning visitor.
 */
export function FreeSeriesEmailCapture() {
  const [email, setEmail] = useState("");
  const [hidden, setHidden] = useState(true); // starts hidden to avoid a hydration flash; shown once we can check localStorage

  useEffect(() => {
    setHidden(localStorage.getItem(DISMISSED_KEY) === "1");
  }, []);

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: () => postJson("/api/leads", { email, source: "grounded_mornings" }),
    onSuccess: () => localStorage.setItem(DISMISSED_KEY, "1"),
  });

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, "1");
    setHidden(true);
  }

  if (hidden) return null;

  if (isSuccess) {
    return (
      <p className="mb-6 text-sm text-[var(--color-ink-soft)]">
        You&rsquo;re in — we&rsquo;ll let you know when new free classes go up.
      </p>
    );
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-[16px] border border-[var(--color-line)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <p className="text-sm text-[var(--color-ink)]">
        Want to hear about new free classes? Drop your email, no account needed.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) mutate();
        }}
        className="flex shrink-0 items-center gap-2"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="w-48 rounded-full border border-[var(--color-line)] bg-transparent px-4 py-2 text-sm text-[var(--color-ink)]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="whitespace-nowrap rounded-full bg-[var(--color-ink)] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Joining…" : "Join"}
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="whitespace-nowrap text-xs text-[var(--color-ink-soft)] underline hover:text-[var(--color-ink)]"
        >
          No thanks
        </button>
      </form>
      {isError && <p className="text-xs text-[#a4453a]">Something went wrong. Please try again.</p>}
    </div>
  );
}
