"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageShell } from "@/components/page-shell";
import { MembershipSection } from "@/components/membership-section";
import { ClassPlayer } from "@/components/class-player";
import { FreeSeriesEmailCapture } from "@/components/free-series-email-capture";
import { useMembership } from "@/lib/use-membership";
import { useStartTrial } from "@/lib/use-start-trial";
import type { PublicClassVideo } from "@/lib/classes-client";

const levels = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const durations = [
  { label: "Any length", max: Infinity },
  { label: "Under 15 min", max: 15 },
  { label: "15-30 min", max: 30 },
  { label: "30+ min", max: Infinity, min: 30 },
] as { label: string; max: number; min?: number }[];

function ClassCard({
  v,
  className = "",
  onLocked,
}: {
  v: PublicClassVideo;
  className?: string;
  onLocked: (title: string) => void;
}) {
  const [ended, setEnded] = useState(false);

  return (
    <div
      id={v.id}
      className={`scroll-mt-24 overflow-hidden rounded-[20px] border border-[var(--color-line-dark)] bg-[var(--color-dark-card)] ${className}`}
    >
      <div
        className={
          v.format === "vertical"
            ? "relative mx-auto aspect-[9/16] max-w-[220px] bg-[var(--color-dark-card)]"
            : "relative aspect-video bg-[var(--color-dark-card)]"
        }
      >
        <ClassPlayer v={v} onLocked={() => onLocked(v.title)} onEnded={v.featured ? () => setEnded(true) : undefined} />
        {ended && v.featured && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/85 p-5 text-center">
            <p className="text-lg lowercase text-white">nice practice.</p>
            <p className="text-xs lowercase text-white/70">
              create a free account to save your streak and keep going with the series.
            </p>
            <a
              href="/sign-up?redirect=%2Flibrary"
              className="btn-brand rounded-full px-5 py-2.5 hover:opacity-90"
              style={{ backgroundColor: "var(--paper)", color: "var(--espresso)" }}
            >
              create a free account
            </a>
            <a href="#membership" className="text-xs lowercase text-white/50 underline hover:text-white/80">
              or subscribe to unlock the full library
            </a>
            <button
              type="button"
              onClick={() => setEnded(false)}
              className="text-xs lowercase text-white/50 underline hover:text-white/80"
            >
              keep watching
            </button>
          </div>
        )}
      </div>
      <div className="p-4 sm:p-6">
        <div className="mb-2 flex flex-wrap gap-1 sm:mb-3 sm:gap-1.5">
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] lowercase tracking-wide text-white/70 sm:px-3 sm:py-1 sm:text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>
            {v.durationMinutes} min
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] lowercase tracking-wide text-white/70 sm:px-3 sm:py-1 sm:text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>
            {v.level}
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] lowercase tracking-wide text-white/70 sm:px-3 sm:py-1 sm:text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>
            {v.style}
          </span>
          {v.isFree && (
            <span
              className="rounded-full px-2 py-0.5 text-[9px] lowercase tracking-wide sm:px-3 sm:py-1 sm:text-[11px]"
              style={{ fontFamily: "var(--font-mono)", backgroundColor: "var(--wild-rose)", color: "var(--espresso)" }}
            >
              free
            </span>
          )}
        </div>
        <h3 className="text-base text-white sm:text-xl">{v.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-white/55 sm:mt-2 sm:text-sm">{v.description}</p>
      </div>
    </div>
  );
}

function ClassCardSkeleton({ vertical = false }: { vertical?: boolean }) {
  return (
    <div
      className={`animate-pulse overflow-hidden rounded-[20px] border border-[var(--color-line-dark)] bg-[var(--color-dark-card)] ${
        vertical ? "w-[70%] flex-shrink-0 sm:w-auto sm:flex-shrink" : ""
      }`}
    >
      <div className={vertical ? "mx-auto aspect-[9/16] max-w-[220px] bg-white/5" : "aspect-video bg-white/5"} />
      <div className="space-y-2 p-4 sm:p-6">
        <div className="h-3 w-24 rounded-full bg-white/10" />
        <div className="h-4 w-3/4 rounded-full bg-white/10" />
      </div>
    </div>
  );
}

export default function Classes() {
  const [level, setLevel] = useState("All");
  const [style, setStyle] = useState("All");
  const [duration, setDuration] = useState(durations[0]);
  const [lockedClassTitle, setLockedClassTitle] = useState<string | null>(null);
  const { session, isMember } = useMembership();
  const { start } = useStartTrial();
  const triggeredTrial = useRef(false);

  function handleLocked(title: string) {
    setLockedClassTitle(title);
    document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" });
  }

  // After a trial sign-up (email or Google), the account exists but checkout hasn't run yet —
  // kick it off once the session is confirmed, instead of leaving the visitor on a bare page.
  useEffect(() => {
    if (triggeredTrial.current || !session) return;
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("start_trial");
    if (plan === "monthly" || plan === "yearly") {
      triggeredTrial.current = true;
      start(plan);
    }
  }, [session, start]);

  const { data, isLoading } = useQuery({
    queryKey: ["classes"],
    queryFn: async () => (await fetch("/api/classes")).json() as Promise<{ classes: PublicClassVideo[] }>,
  });
  const allVideos = data?.classes ?? [];
  const featured = allVideos.filter((v) => v.featured);
  // The library grid below shows everything else; the featured free series already has its own
  // section above, so it isn't repeated here.
  const libraryVideos = allVideos.filter((v) => !v.featured);
  const styles = Array.from(new Set(libraryVideos.map((v) => v.style).filter(Boolean)));

  const filtered = useMemo(() => {
    return libraryVideos.filter((v) => {
      if (level !== "All" && v.level !== level) return false;
      if (style !== "All" && v.style !== style) return false;
      if (duration.min && v.durationMinutes < duration.min) return false;
      if (!duration.min && v.durationMinutes > duration.max) return false;
      return true;
    });
  }, [libraryVideos, level, style, duration]);

  return (
    <PageShell>
      {/* Header */}
      <section className="px-5 pb-14 pt-28 sm:px-6 sm:pt-32" style={{ backgroundColor: "var(--paper)" }}>
        <div className="mx-auto max-w-[1200px]">
          <p className="label">01 · class library</p>
          <h1 className="mt-3 text-4xl sm:text-5xl" style={{ color: "var(--espresso)" }}>
            practice on your time
          </h1>
          <p className="mt-4 max-w-xl" style={{ color: "var(--color-ink-soft)" }}>
            Filter by duration, level, and style, or start with the free vertical series below,
            made for practicing straight from your phone.
          </p>
        </div>
      </section>

      {/* Featured vertical free series */}
      <section className="px-5 py-16 sm:px-6" style={{ backgroundColor: "var(--sand)" }}>
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-6">
            <h2 className="text-2xl" style={{ color: "var(--espresso)" }}>grounded mornings: free series</h2>
            <p className="label">vertical format · free forever</p>
          </div>
          <FreeSeriesEmailCapture />
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => <ClassCardSkeleton key={i} vertical />)
              : featured.map((v) => (
                  <ClassCard
                    key={v.id}
                    v={v}
                    className="w-[70%] flex-shrink-0 snap-center sm:w-auto sm:flex-shrink"
                    onLocked={handleLocked}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* Filters — browsing the library never requires an account; locked classes show a
          preview and prompt to join only when a visitor actually presses play on them. */}
      <section className="px-5 pb-8 pt-14 sm:px-6" style={{ backgroundColor: "var(--paper)" }}>
        <div className="mx-auto max-w-[1200px]">
          <p className="label mb-3">02 · filter</p>
          <div className="flex flex-wrap gap-3">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="label rounded-full border bg-transparent px-5 py-2.5"
              style={{ borderColor: "var(--line)", color: "var(--espresso)" }}
            >
              <option value="All">all levels</option>
              {levels.slice(1).map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="label rounded-full border bg-transparent px-5 py-2.5"
              style={{ borderColor: "var(--line)", color: "var(--espresso)" }}
            >
              <option value="All">all styles</option>
              {styles.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={duration.label}
              onChange={(e) => setDuration(durations.find((d) => d.label === e.target.value)!)}
              className="label rounded-full border bg-transparent px-5 py-2.5"
              style={{ borderColor: "var(--line)", color: "var(--espresso)" }}
            >
              {durations.map((d) => (
                <option key={d.label} value={d.label}>{d.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="px-5 pb-24 sm:px-6" style={{ backgroundColor: "var(--paper)" }}>
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <ClassCardSkeleton key={i} />)
              : filtered.map((v) => <ClassCard key={v.id} v={v} onLocked={handleLocked} />)}
          </div>
          {!isLoading && filtered.length === 0 && (
            <p className="py-16 text-center" style={{ color: "var(--color-ink-soft)" }}>
              no classes match those filters yet.
            </p>
          )}
        </div>
      </section>

      {!isMember && <MembershipSection lockedClassTitle={lockedClassTitle} />}
    </PageShell>
  );
}
