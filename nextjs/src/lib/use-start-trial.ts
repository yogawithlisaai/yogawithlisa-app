"use client";

import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/fetch-json";

/**
 * Shared "Start your 7-day free trial" behavior for the pricing page and the in-app membership
 * CTA. Always goes straight to Stripe Checkout — /api/billing/checkout handles both a signed-in
 * visitor (attaches to their account, lands on /library) and a signed-out visitor (card-first:
 * no account exists yet, so /welcome creates one once checkout succeeds).
 */
export function useStartTrial() {
  const checkout = useMutation({
    mutationFn: (plan: "monthly" | "yearly") => postJson<{ url: string }>("/api/billing/checkout", { plan }),
    onSuccess: (data) => {
      window.location.href = data.url;
    },
  });

  function start(plan: "monthly" | "yearly") {
    checkout.mutate(plan);
  }

  return { start, isPending: checkout.isPending, isError: checkout.isError };
}
