import Link from "next/link";
import { AppShell } from "@/components/rise/app-shell";
import { Art } from "@/components/rise/art";
import { EVENTS } from "@/data/events";
import { pacificToday } from "@/lib/dates";
import { RETREAT_IDS } from "@/lib/upcoming";

export const metadata = { title: "Retreats | Rise" };
export const dynamic = "force-dynamic";

export default function Retreats() {
  const today = pacificToday();
  const upcoming = EVENTS.filter((e) => RETREAT_IDS.includes(e.id) && e.endDateISO >= today);
  const bali = upcoming.find((e) => e.id === "bali-aethera");
  const more = upcoming.filter((e) => e.id !== "bali-aethera");

  return (
    <AppShell>
      <h1 className="text-4xl sm:text-5xl">retreats</h1>
      <p className="mt-2" style={{ color: "var(--muted)" }}>Return to your essence, together.</p>

      <div className="mt-7 grid gap-10 lg:grid-cols-2">
        {bali && (
          <Link
            href="/retreats/bali"
            className="rise-card flex h-[420px] justify-center pt-10"
            style={{ backgroundColor: "var(--evergreen)" }}
          >
            <span
              className="tag absolute left-5 top-5 rounded-[10px] px-3 py-1.5"
              style={{ backgroundColor: "var(--blush)", color: "var(--burgundy)" }}
            >
              featured
            </span>
            <Art name="rose-blush" className="h-56 w-56" />
            <span className="rise-glass absolute inset-x-3 bottom-3 !p-4">
              <span className="tag block" style={{ color: "var(--latte)" }}>april 2027 · canggu, bali</span>
              <span className="mt-1 block text-xl leading-snug" style={{ fontWeight: 500 }}>Return to Your Essence</span>
              <span className="mt-1 block text-sm opacity-90">with Aethera · 10 spots a week</span>
            </span>
          </Link>
        )}

        {more.length > 0 && (
          <section aria-labelledby="more-retreats">
            <h2 id="more-retreats" className="text-2xl">more to explore</h2>
            <ul className="mt-4 space-y-3">
              {more.map((r) => (
                <li key={r.id}>
                  <a href={r.links[0]?.href} target="_blank" rel="noreferrer" className="rise-row hover:bg-[var(--paper)]">
                    <span
                      className="flex h-[76px] w-[76px] flex-none items-center justify-center rounded-[18px]"
                      style={{ backgroundColor: "var(--chip)" }}
                    >
                      <Art name="sprout" className="h-14 w-14" />
                    </span>
                    <span className="min-w-0">
                      <span className="tag block">{r.location}</span>
                      <span className="mt-0.5 block leading-snug" style={{ fontWeight: 500 }}>{r.title}</span>
                      <span className="mt-0.5 block text-sm" style={{ color: "var(--muted)" }}>{r.dateLabel}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {upcoming.length === 0 && <p>New retreats are on the way.</p>}
      </div>
    </AppShell>
  );
}
