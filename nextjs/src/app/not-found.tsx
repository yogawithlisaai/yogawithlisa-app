import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="flex min-h-[70vh] items-center justify-center bg-[var(--color-cream)] px-6 pt-24 text-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-terracotta)]">404</p>
          <h1 className="mt-3 font-serif text-3xl text-[var(--color-ink)] sm:text-4xl">
            We couldn&rsquo;t find that page
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[var(--color-ink-soft)]">
            The page you were looking for may have moved. Here are some places to go instead.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="rounded-full bg-[var(--color-ink)] px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition-opacity hover:opacity-85"
            >
              Home
            </Link>
            <Link
              href="/library"
              className="rounded-full border border-[var(--color-ink)] px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-ink)] transition-colors hover:bg-white"
            >
              Library
            </Link>
            <Link
              href="/pricing"
              className="rounded-full border border-[var(--color-ink)] px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-ink)] transition-colors hover:bg-white"
            >
              Pricing
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
