import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Membership Terms | Yoga with Lisa Rose",
  description: "Trial, billing, and cancellation terms for the Yoga with Lisa Rose membership.",
};

export default function TermsPage() {
  return (
    <PageShell>
      <section className="bg-white px-5 pb-24 pt-32 sm:px-6 sm:pt-36">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">Legal</p>
          <h1 className="mt-3 font-serif text-4xl text-[var(--color-ink)] sm:text-5xl">Membership Terms</h1>
          <p className="mt-6 leading-relaxed text-[var(--color-ink-soft)]">
            These terms cover the Yoga with Lisa Rose paid membership. For how we handle your
            data, see our{" "}
            <a href="/privacy" className="underline hover:text-[var(--color-ink)]">
              Privacy Policy
            </a>
            .
          </p>

          <h2 className="mt-8 font-serif text-xl text-[var(--color-ink)]">Free trial</h2>
          <p className="mt-2 leading-relaxed text-[var(--color-ink-soft)]">
            New members get a 7-day free trial. A valid card is required to start the trial. If
            you cancel before the trial ends, you will not be charged.
          </p>

          <h2 className="mt-8 font-serif text-xl text-[var(--color-ink)]">Billing</h2>
          <p className="mt-2 leading-relaxed text-[var(--color-ink-soft)]">
            After the trial, membership is billed automatically at $16.99/month or $169.99/year,
            depending on the plan you choose, until you cancel. Payments are processed securely by
            Stripe; we never store your card details ourselves.
          </p>

          <h2 className="mt-8 font-serif text-xl text-[var(--color-ink)]">Cancellation</h2>
          <p className="mt-2 leading-relaxed text-[var(--color-ink-soft)]">
            You can cancel anytime from your account's billing portal. Cancelling stops future
            charges; you keep access through the end of the period you already paid for.
          </p>

          <p className="mt-10 text-sm text-[var(--color-ink-soft)]">
            Questions about billing? Reach out and we&rsquo;ll help directly.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
