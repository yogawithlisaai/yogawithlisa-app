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
      className="btn-brand mt-4 inline-block rounded-full px-6 py-3 disabled:opacity-60"
      style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}
    >
      {portal.isPending ? "redirecting…" : "manage your plan"}
    </button>
  );
}
