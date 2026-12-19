"use client";

import { useState } from "react";
import { useStartTrial } from "@/lib/use-start-trial";

const PERKS = [
  "Early access to the MindShift app (coming soon)",
  "Our full on-demand library",
  "New videos every month",
  "Meditation & mindfulness series",
  "Vegan, gluten-free meal plans",
];

/**
 * Rendered wherever a signed-in visitor isn't an active member yet (classes, MindShift,
 * recipes), and linked to from locked-content taps. id="membership" so callers can
 * scrollIntoView() it.
 */
export function MembershipSection({ lockedClassTitle }: { lockedClassTitle?: string | null }) {
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");
  const { start, isPending, isError } = useStartTrial();

  return (
    <section id="membership" className="scroll-mt-24 px-5 py-20 sm:px-6" style={{ backgroundColor: "var(--sand)" }}>
      <div
        className="mx-auto max-w-3xl rounded-[2.5rem] px-8 py-14 text-center sm:py-16"
        style={{ backgroundColor: "var(--espresso)" }}
      >
        {lockedClassTitle && (
          <p
            className="mx-auto mb-6 max-w-sm rounded-full px-5 py-2.5 text-sm lowercase"
            style={{ backgroundColor: "var(--wild-rose)", color: "var(--espresso)" }}
          >
            &ldquo;{lockedClassTitle}&rdquo; is part of the membership. subscribe to unlock the full library.
          </p>
        )}
        <p className="label" style={{ color: "rgba(248,244,239,0.6)" }}>03 · membership</p>
        <h2 className="mt-3 text-3xl sm:text-4xl" style={{ color: "var(--paper)" }}>
          join yoga with lisa rose
        </h2>

        <ul className="mx-auto mt-8 max-w-sm space-y-3 text-left">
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
            style={
              plan === "monthly"
                ? { backgroundColor: "var(--paper)", color: "var(--espresso)" }
                : { color: "rgba(248,244,239,0.7)" }
            }
          >
            monthly: $16.99
          </button>
          <button
            type="button"
            onClick={() => setPlan("yearly")}
            className="label rounded-full px-5 py-2 transition-colors"
            style={
              plan === "yearly"
                ? { backgroundColor: "var(--paper)", color: "var(--espresso)" }
                : { color: "rgba(248,244,239,0.7)" }
            }
          >
            yearly: $169.99 (2 months free)
          </button>
        </div>

        <p className="mt-6 text-sm" style={{ color: "rgba(248,244,239,0.7)" }}>
          7-day free trial, then {plan === "monthly" ? "$16.99/month" : "$169.99/year"}.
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
        {isError && (
          <p className="mt-3 text-sm" style={{ color: "#f2b8ab" }}>something went wrong. please try again.</p>
        )}
        <p className="mt-4 text-xs" style={{ color: "rgba(248,244,239,0.4)" }}>card required. cancel anytime.</p>
      </div>
    </section>
  );
}
