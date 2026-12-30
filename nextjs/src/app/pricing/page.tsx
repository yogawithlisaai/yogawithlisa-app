"use client";

import { useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { useStartTrial } from "@/lib/use-start-trial";

const PERKS = [
  "Talk to Rise, your practice guide, with streaks and notes",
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
      <section className="px-5 pb-20 pt-28 sm:px-6 sm:pt-32" style={{ backgroundColor: "var(--sand)" }}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="label">01 · membership</p>
          <h1 className="mt-3 text-4xl sm:text-5xl" style={{ color: "var(--espresso)" }}>
            one plan, everything included
          </h1>
          <p className="mx-auto mt-4 max-w-lg" style={{ color: "var(--color-ink-soft)" }}>
            Start with a 7-day free trial. Cancel anytime, no questions asked.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-xl rounded-[2.5rem] px-8 py-14 text-center sm:py-16" style={{ backgroundColor: "var(--espresso)" }}>
          <ul className="mx-auto max-w-sm space-y-3 text-left">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-3 text-sm" style={{ color: "rgba(248,244,239,0.8)" }}>
                <span aria-hidden="true" className="mt-0.5" style={{ color: "var(--wild-rose)" }}>✓</span>
                {perk}
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-9 inline-flex rounded-full border p-1" style={{ borderColor: "rgba(248,244,239,0.2)" }}>
            <button
              type="button"
              onClick={() => setPlan("monthly")}
              className="label rounded-full px-5 py-2 transition-colors"
              style={plan === "monthly" ? { backgroundColor: "var(--paper)", color: "var(--espresso)" } : { color: "rgba(248,244,239,0.7)" }}
            >
              monthly: $16.99
            </button>
            <button
              type="button"
              onClick={() => setPlan("yearly")}
              className="label rounded-full px-5 py-2 transition-colors"
              style={plan === "yearly" ? { backgroundColor: "var(--paper)", color: "var(--espresso)" } : { color: "rgba(248,244,239,0.7)" }}
            >
              yearly: $169.99 (2 months free)
            </button>
          </div>

          <p className="mt-6 text-sm" style={{ color: "rgba(248,244,239,0.7)" }}>
            7-day free trial, then {plan === "monthly" ? "$16.99/month" : "$169.99/year"}. Card
            required to start. Cancel anytime before the trial ends and you won&rsquo;t be charged.
          </p>

          <button
            type="button"
            onClick={() => start(plan)}
            disabled={isPending}
            className="btn-brand mt-8 block w-full rounded-full px-6 py-3.5 transition-opacity hover:opacity-90 disabled:opacity-60 sm:mx-auto sm:w-auto sm:px-9"
            style={{ backgroundColor: "var(--paper)", color: "var(--espresso)" }}
          >
            {isPending ? "redirecting…" : "start your 7-day free trial"}
          </button>
          {isError && <p className="mt-3 text-sm" style={{ color: "#f2b8ab" }}>something went wrong. please try again.</p>}
          <p className="mt-4 text-xs" style={{ color: "rgba(248,244,239,0.4)" }}>card required. cancel anytime.</p>
        </div>

        <p className="mx-auto mt-10 max-w-lg text-center text-sm" style={{ color: "var(--color-ink-soft)" }}>
          Prefer to try a class first?{" "}
          <Link href="/library#free-1" className="font-semibold hover:underline" style={{ color: "var(--espresso)" }}>
            Start the free Grounded Mornings series
          </Link>
          , no account needed.
        </p>
      </section>
    </PageShell>
  );
}
