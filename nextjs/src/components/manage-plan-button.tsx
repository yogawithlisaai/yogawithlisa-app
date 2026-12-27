"use client";

import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/fetch-json";

/** Opens the existing Stripe billing portal (/api/billing/portal) in place — no new billing logic. */
export function ManagePlanButton() {
  const portal = useMutation({
    mutationFn: () => postJson<{ url: string }>("/api/billing/portal"),
    onSuccess: (data) => {
      window.location.href = data.url;
    },
  });

  return (
    <button
      type="button"
      onClick={() => portal.mutate()}
      disabled={portal.isPending}
      className="rise-btn w-full disabled:opacity-60 sm:w-auto"
    >
      {portal.isPending ? "redirecting…" : "manage your plan"}
    </button>
  );
}
