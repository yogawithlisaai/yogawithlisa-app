import { PageShell } from "@/components/page-shell";
import { MindShiftWaitlistEmailCapture } from "@/components/mindshift-waitlist-email-capture";

export default function MindShiftPage() {
  return (
    <PageShell>
      <section className="flex min-h-[70vh] items-center bg-[var(--color-cream)] px-5 pb-16 pt-32 sm:px-6 sm:pt-36">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">
            Coming soon
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[var(--color-ink)] sm:text-5xl">MindShift AI</h1>
          <p className="mx-auto mt-4 max-w-md text-[var(--color-ink-soft)]">
            MindShift is moving into the Yoga with Lisa Rose app: log your practice in a tap, watch your streak
            build, and get a short, personalized check-in. It&rsquo;s coming soon — join the waitlist and
            we&rsquo;ll let you know the moment it&rsquo;s ready.
          </p>
          <div className="mt-8 flex justify-center">
            <MindShiftWaitlistEmailCapture />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
