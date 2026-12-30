import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { Art, artForClass } from "@/components/rise/art";
import { StreakCard } from "@/features/mindshift/components/streak-card";
import { TalkToRise } from "@/features/mindshift/components/talk-to-rise";
import { getPublicClassCatalog } from "@/lib/classes";
import { pacificToday } from "@/lib/dates";
import { isActiveMember } from "@/lib/membership";
import { createClient } from "@/lib/supabase/server";
import { upcomingSessions } from "@/lib/upcoming";

export default async function Home() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fdashboard");

  const [isMember, catalog] = await Promise.all([isActiveMember(supabase, user.id), getPublicClassCatalog(supabase)]);
  const next = upcomingSessions(pacificToday())[0];
  const available = catalog.filter((c) => c.available);
  // A different class each day, the same one all day. Free accounts only see classes they can play.
  const pool = isMember ? available : available.filter((c) => c.isFree);
  const today = pool[Math.floor(Date.parse(pacificToday()) / 86_400_000) % (pool.length || 1)];

  return (
    <AppShell>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">hello, beautiful.</h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>How is your nervous system today?</p>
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

      <div className="mt-7 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <TalkToRise isMember={isMember} />

        <div className="space-y-3">
          {next && (
            <a
              href={next.href ?? "/library?tab=live"}
              {...(next.href ? { target: "_blank", rel: "noreferrer" } : {})}
              className="rise-row hover:bg-[var(--paper)]"
            >
              <span
                className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-[18px]"
                style={{ backgroundColor: "var(--evergreen)" }}
              >
                <Art name="breath" className="h-14 w-14" />
              </span>
              <span className="min-w-0">
                <span className="tag block">up next · in person</span>
                <span className="mt-0.5 block leading-snug" style={{ fontWeight: 500 }}>{next.title}</span>
                <span className="mt-0.5 block text-sm" style={{ color: "var(--muted)" }}>{next.when}</span>
              </span>
            </a>
          )}
          {today && (
            <Link href={`/library/${today.id}`} className="rise-row hover:bg-[var(--paper)]">
              <span
                className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-[18px]"
                style={{ backgroundColor: "var(--blush)" }}
              >
                <Art name={artForClass(today.style)} className="h-14 w-14" />
              </span>
              <span className="min-w-0">
                <span className="tag block">today&rsquo;s practice · {today.durationMinutes} min</span>
                <span className="mt-0.5 block leading-snug" style={{ fontWeight: 500 }}>{today.title}</span>
                <span className="mt-0.5 block text-sm" style={{ color: "var(--muted)" }}>{today.style}</span>
              </span>
            </Link>
          )}
          {isMember && <StreakCard />}
        </div>
      </div>
    </AppShell>
  );
}
