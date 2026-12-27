import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { Art, artForClass } from "@/components/rise/art";
import { EVENTS } from "@/data/events";
import { createClient } from "@/lib/supabase/server";
import { getPublicClassCatalog } from "@/lib/classes";

const WORK_WITH_LISA_URL = "https://yogawithlisarose.com/book.html";

/** Retreats shown on home, by event id. Dates and links come from src/data/events.ts. */
const RETREAT_IDS = ["rise-and-root", "bali-aethera"];

export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fdashboard");

  const name = (user.user_metadata?.name as string | undefined)?.trim();
  const firstName = name?.split(" ")[0];

  const classes = (await getPublicClassCatalog(supabase)).filter((c) => c.available);
  const today = classes[0];
  const more = classes.slice(1, 4);

  const now = new Date().toISOString().slice(0, 10);
  const retreats = EVENTS.filter((e) => RETREAT_IDS.includes(e.id) && e.endDateISO >= now).sort((a, b) =>
    a.sortDateISO.localeCompare(b.sortDateISO),
  );

  return (
    <AppShell>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">hello, beautiful.</h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>
            {firstName ? `Welcome back, ${firstName}. ` : ""}Ready to practice?
          </p>
        </div>
        <Link
          href="/profile"
          aria-label="Your profile"
          className="flex h-14 w-14 flex-none items-center justify-center rounded-full"
          style={{ backgroundColor: "var(--blush)" }}
        >
          <Art name="rose" className="h-11 w-11" />
        </Link>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-8">
        {today && (
          <section aria-label="Today's practice">
            <Link
              href={`/library#${today.id}`}
              className="rise-card flex h-[340px] justify-center pt-8"
              style={{ backgroundColor: "var(--burgundy)" }}
            >
              <Art name="sun" className="h-44 w-44" />
              <span className="rise-glass absolute inset-x-3 bottom-3">
                <span className="tag block" style={{ color: "var(--latte)" }}>
                  today · {today.durationMinutes} min
                </span>
                <span className="mt-1 block text-lg leading-snug" style={{ fontWeight: 500 }}>
                  {today.title}
                </span>
                <span className="text-sm opacity-90">{today.level}</span>
              </span>
            </Link>
          </section>
        )}

        {more.length > 0 && (
          <section aria-labelledby="keep-practicing">
            <div className="flex items-baseline justify-between">
              <h2 id="keep-practicing" className="text-2xl">keep practicing</h2>
              <Link href="/library" className="py-2 text-sm" style={{ color: "var(--mocha)", fontWeight: 500 }}>
                See all
              </Link>
            </div>
            <ul className="mt-3 space-y-3">
              {more.map((v) => (
                <li key={v.id}>
                  <Link href={`/library#${v.id}`} className="rise-row hover:bg-[var(--paper)]">
                    <span
                      className="flex h-[64px] w-[64px] flex-none items-center justify-center rounded-[16px]"
                      style={{ backgroundColor: "var(--chip)" }}
                    >
                      <Art name={artForClass(v.style)} className="h-12 w-12" />
                    </span>
                    <span className="min-w-0">
                      <span className="tag block">
                        {v.style} · {v.durationMinutes} min
                      </span>
                      <span className="mt-0.5 block leading-snug" style={{ fontWeight: 500 }}>
                        {v.title}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {retreats.length > 0 && (
        <section className="mt-12" aria-labelledby="retreats">
          <h2 id="retreats" className="text-2xl">retreats</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-6">
            {retreats.map((r) => {
              const evergreen = r.id === "bali-aethera";
              return (
                <a
                  key={r.id}
                  href={r.links[0]?.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rise-card flex h-[320px] justify-center pt-6"
                  style={{ backgroundColor: evergreen ? "var(--evergreen)" : "var(--blush)" }}
                >
                  <Art name={evergreen ? "rose-blush" : "sprout"} className="h-40 w-40" />
                  <span className="rise-glass absolute inset-x-3 bottom-3">
                    <span className="tag block" style={{ color: "var(--latte)" }}>{r.location}</span>
                    <span className="mt-1 block text-lg leading-snug" style={{ fontWeight: 500 }}>{r.title}</span>
                    <span className="block text-sm opacity-90">{r.dateLabel}</span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <section className="rise-card mt-12 p-6 sm:p-8" style={{ backgroundColor: "var(--paper)" }}>
        <h2 className="text-2xl">practice with lisa</h2>
        <p className="mt-2" style={{ color: "#5a463b" }}>
          Group classes, private sessions, retreats, and corporate wellness.
        </p>
        <a href={WORK_WITH_LISA_URL} className="rise-btn mt-5 w-full sm:w-auto">
          Book with Lisa
        </a>
      </section>
    </AppShell>
  );
}
