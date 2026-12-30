import Link from "next/link";
import { AppShell } from "@/components/rise/app-shell";
import { Art } from "@/components/rise/art";
import { APPLY_HREF, INCLUDED, PRICING, WEEKS } from "@/data/retreats";

export const metadata = { title: "Return to Your Essence, Bali | Rise" };

export default function BaliRetreat() {
  return (
    <AppShell>
      <article className="mx-auto max-w-xl">
        <header className="rise-card flex h-[400px] justify-center pt-12" style={{ backgroundColor: "var(--evergreen)" }}>
          <Link
            href="/retreats"
            aria-label="Back to retreats"
            className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-[14px] text-xl"
            style={{ backgroundColor: "rgba(248,244,239,0.16)", color: "var(--paper)" }}
          >
            ‹
          </Link>
          <Art name="rose-blush" className="h-48 w-48" />
          <div className="rise-glass absolute inset-x-3 bottom-3 !p-4">
            <p className="tag" style={{ color: "var(--latte)" }}>april 2027 · canggu, bali</p>
            <h1 className="mt-1 text-xl normal-case" style={{ fontWeight: 500 }}>Return to Your Essence</h1>
            <p className="mt-1 text-sm opacity-90">Yoga with Lisa Rose × Aethera</p>
          </div>
        </header>

        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          {["6 nights a week", "10 spots a week", "Meals included"].map((f) => (
            <li key={f} className="rounded-[14px] border px-3 py-2" style={{ borderColor: "var(--color-line)" }}>{f}</li>
          ))}
        </ul>

        <h2 className="mt-9 text-2xl">choose your week</h2>
        <div className="mt-4 space-y-3">
          {WEEKS.map((w) => (
            <section key={w.title} className="rise-card p-5" style={{ backgroundColor: "var(--paper)" }}>
              <p className="tag">{w.dates}</p>
              <h3 className="mt-1 text-lg normal-case" style={{ fontWeight: 500 }}>{w.title}</h3>
              <p className="mt-2 text-[0.9375rem]">{w.desc}</p>
              <a
                href={w.itineraryHref}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-[44px] items-center text-sm underline"
                style={{ color: "var(--mocha)", fontWeight: 500 }}
              >
                See the itinerary
              </a>
            </section>
          ))}
        </div>

        <h2 className="mt-9 text-2xl">what&rsquo;s included</h2>
        <ul className="mt-4 space-y-2">
          {INCLUDED.map((i) => (
            <li key={i} className="flex gap-3"><span aria-hidden="true" style={{ color: "var(--burgundy)" }}>✓</span>{i}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
          Not included: international flights, travel insurance, visa, tips and personal spending.
        </p>

        <h2 className="mt-9 text-2xl">rooms</h2>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>Per person, per stay.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRICING.map((t) => (
            <section key={t.label} className="rise-card border p-5" style={{ borderColor: "var(--hairline)" }}>
              <h3 className="normal-case" style={{ fontWeight: 500 }}>{t.label}</h3>
              <dl className="mt-2">
                {t.rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1"><dt>{k}</dt><dd style={{ fontWeight: 500 }}>{v}</dd></div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p className="mt-4 text-sm">
          A 50% non-refundable deposit holds your spot. The rest is due 60 days before the retreat. All sales are final.
        </p>
        <a href={APPLY_HREF} target="_blank" rel="noreferrer" className="rise-btn mt-6 w-full">Apply for Bali</a>
      </article>
    </AppShell>
  );
}
