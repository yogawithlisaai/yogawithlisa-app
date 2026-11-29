"use client";

import { useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { useStartTrial } from "@/lib/use-start-trial";

const PERKS = [
  "Full access to MindShift AI — log practice, track streaks, get recommendations",
  "The full on-demand class library",
  "New classes every month",
  "Monthly live classes",
  "Member-only vegan & gluten-free recipes",
  "Exclusive in-person events and discounts",
];

export default function PricingPage() {
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");
  const { start, isPending, isError } = useStartTrial();

  return (
    <PageShell>
      <section className="bg-[var(--color-cream)] px-5 pb-20 pt-32 sm:px-6 sm:pt-36">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">Membership</p>
          <h1 className="mt-3 font-serif text-4xl text-[var(--color-ink)] sm:text-5xl">
            One plan, <em className="italic">everything</em> included
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[var(--color-ink-soft)]">
            Start with a 7-day free trial. Cancel anytime, no questions asked.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-xl rounded-[2.5rem] bg-[var(--color-dark)] px-8 py-14 text-center sm:py-16">
          <ul className="mx-auto max-w-sm space-y-3 text-left">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-3 text-sm text-white/80">
                <span aria-hidden="true" className="mt-0.5 text-white">✓</span>
                {perk}
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-9 inline-flex rounded-full border border-white/20 p-1">
            <button
              type="button"
              onClick={() => setPlan("monthly")}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
                plan === "monthly" ? "bg-white text-[var(--color-ink)]" : "text-white/70"
              }`}
            >
              Monthly: $16.99
            </button>
            <button
              type="button"
              onClick={() => setPlan("yearly")}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-widest transition-colors ${
                plan === "yearly" ? "bg-white text-[var(--color-ink)]" : "text-white/70"
              }`}
            >
              Yearly: $169.99 (2 months free)
            </button>
          </div>

          <p className="mt-6 text-sm text-white/70">
            7-day free trial, then {plan === "monthly" ? "$16.99/month" : "$169.99/year"}. Card
            required to start. Cancel anytime before the trial ends and you won&rsquo;t be charged.
          </p>

          <button
            type="button"
            onClick={() => start(plan)}
            disabled={isPending}
            className="mt-8 block w-full rounded-full bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-ink)] transition-opacity hover:opacity-90 disabled:opacity-60 sm:mx-auto sm:w-auto sm:px-9"
          >
            {isPending ? "Redirecting…" : "Start your 7-day free trial"}
          </button>
          {isError && <p className="mt-3 text-sm text-[#f2b8ab]">Something went wrong. Please try again.</p>}
          <p className="mt-4 text-xs text-white/40">Card required. Cancel anytime.</p>
        </div>

        <p className="mx-auto mt-10 max-w-lg text-center text-sm text-[var(--color-ink-soft)]">
          Prefer to try a class first?{" "}
          <Link href="/classes#free-1" className="font-semibold text-[var(--color-ink)] hover:underline">
            Start the free Grounded Mornings series
          </Link>
          , no account needed.
        </p>
      </section>
    </PageShell>
  );
}
