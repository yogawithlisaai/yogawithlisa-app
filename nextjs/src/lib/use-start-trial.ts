"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/fetch-json";
import { useSession } from "@/lib/use-session";

/**
 * Shared "Start your 7-day free trial" behavior for the pricing page and the in-app membership
 * CTA. A signed-in visitor goes straight to Stripe Checkout. A signed-out visitor is sent to
 * sign-up first (with the chosen plan in the URL) instead of hitting the checkout API directly,
 * which would otherwise 401 and surface as a generic error.
 */
export function useStartTrial() {
  const router = useRouter();
  const { session } = useSession();

  const checkout = useMutation({
    mutationFn: (plan: "monthly" | "yearly") => postJson<{ url: string }>("/api/billing/checkout", { plan }),
    onSuccess: (data) => {
      window.location.href = data.url;
    },
  });

  function start(plan: "monthly" | "yearly") {
    if (!session) {
      router.push(`/sign-up?intent=trial&plan=${plan}&redirect=${encodeURIComponent("/classes")}`);
      return;
    }
    checkout.mutate(plan);
  }

  return { start, isPending: checkout.isPending, isError: checkout.isError };
}
