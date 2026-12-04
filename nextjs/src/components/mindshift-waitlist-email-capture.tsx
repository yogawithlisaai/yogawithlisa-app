"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/fetch-json";

/** Email capture for the MindShift "coming soon to the app" page — reuses the same
 * free_series_leads table as FreeSeriesEmailCapture, tagged with a different source. */
export function MindShiftWaitlistEmailCapture() {
  const [email, setEmail] = useState("");

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: () => postJson("/api/leads", { email, source: "mindshift_waitlist" }),
  });

  if (isSuccess) {
    return (
      <p className="text-sm text-[var(--color-ink-soft)]">
        You&rsquo;re on the list — we&rsquo;ll let you know the moment MindShift is ready.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (email.trim()) mutate();
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className="w-full rounded-full border border-[var(--color-line)] bg-transparent px-5 py-3 text-sm text-[var(--color-ink)] sm:w-64"
      />
      <button
        type="submit"
        disabled={isPending}
        className="whitespace-nowrap rounded-full bg-[var(--color-ink)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "Joining…" : "Join the waitlist"}
      </button>
      {isError && <p className="text-xs text-[#a4453a]">Something went wrong. Please try again.</p>}
    </form>
  );
}
