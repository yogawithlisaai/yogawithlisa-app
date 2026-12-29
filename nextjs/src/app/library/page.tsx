"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MembershipSection } from "@/components/membership-section";
import { ClassPlayer, LockIcon } from "@/components/class-player";
import { AppShell } from "@/components/rise/app-shell";
import { Art, artForClass } from "@/components/rise/art";
import { FreeSeriesEmailCapture } from "@/components/free-series-email-capture";
import { useMembership } from "@/lib/use-membership";
import { localToday } from "@/lib/dates";
import { upcomingSessions } from "@/lib/upcoming";
import { useSavedClasses } from "@/lib/use-saved-classes";
import { useStartTrial } from "@/lib/use-start-trial";
import { posterUrl, type PublicClassVideo } from "@/lib/classes-client";

const levels = ["Beginner", "Intermediate", "Advanced"];
const durations = [
  { label: "Any length", max: Infinity },
  { label: "Under 15 min", max: 15 },
  { label: "15-30 min", max: 30 },
  { label: "30+ min", max: Infinity, min: 30 },
] as { label: string; max: number; min?: number }[];

/** Offered when a free class ends: save progress, or keep going. */
function NicePractice({ onDismiss, onMembership }: { onDismiss: () => void; onMembership: () => void }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[rgba(40,26,20,0.92)] p-5 text-center">
      <p className="text-xl lowercase text-white">nice practice.</p>
      <p className="text-sm text-white/80">
        Create a free account to save classes and join the community.
      </p>
      <Link href="/sign-up?redirect=%2Flibrary" className="rise-btn rise-btn-soft w-full">
        Create a free account
      </Link>
      <a href="#membership" onClick={onMembership} className="py-2 text-sm text-white/80 underline">
        or subscribe to unlock the full library
      </a>
      <button type="button" onClick={onDismiss} className="py-2 text-sm text-white/80 underline">
        keep watching
      </button>
    </div>
  );
}

/** Small photo tile for the free vertical series. Tapping it opens the player. */
function SeriesCard({ v, onOpen }: { v: PublicClassVideo; onOpen: () => void }) {
  const poster = posterUrl(v.thumbnailKey);
  return (
    <button
      id={v.id}
      type="button"
      onClick={onOpen}
      disabled={!v.available}
      className="w-[37%] min-w-[132px] max-w-[176px] flex-none scroll-mt-10 snap-start text-left sm:w-[176px] sm:scroll-mt-28"
    >
      <span
        className="relative flex aspect-[9/16] items-center justify-center overflow-hidden rounded-[22px]"
        style={{ backgroundColor: "var(--blush)" }}
      >
        <Art name={artForClass(v.style)} className="w-3/5" />
        {poster && (
          <img
            src={poster}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90"
        >
          <svg width="12" height="14" viewBox="0 0 18 20" fill="var(--espresso)">
            <path d="M17 10L0.5 19.5V0.5L17 10Z" />
          </svg>
        </span>
      </span>
      <span className="tag mt-2.5 block">{v.durationMinutes} min</span>
      <span className="mt-0.5 block text-sm leading-snug" style={{ fontWeight: 500 }}>
        {v.title.replace(/^Grounded Mornings,\s*/, "")}
      </span>
    </button>
  );
}

/** One class in the library list. Tapping it opens the class page. */
function ClassRow({
  v,
  locked,
}: {
  v: PublicClassVideo;
  locked: boolean;
}) {
  const poster = posterUrl(v.thumbnailKey);
  return (
    <li id={v.id} className="scroll-mt-10 sm:scroll-mt-28">
      <Link href={`/library/${v.id}`} className="rise-row h-full transition-colors hover:bg-[var(--paper)]">
        <span
          className="relative flex h-[76px] w-[76px] flex-none items-center justify-center overflow-hidden rounded-[16px]"
          style={{ backgroundColor: "var(--chip)" }}
        >
          <Art name={artForClass(v.style)} className="h-14 w-14" />
          {poster && v.available && (
            <img
              src={poster}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="tag block">
            {v.style} · {v.durationMinutes} min
          </span>
          <span className="mt-0.5 block text-base leading-snug" style={{ fontWeight: 500 }}>
            {v.title}
          </span>
          <span className="mt-0.5 block text-sm" style={{ color: "var(--muted)" }}>
            {v.available ? v.level : "Coming soon"}
          </span>
        </span>
        {v.available && locked && (
          <span className="pr-2" style={{ color: "var(--mocha)" }}>
            <LockIcon />
            <span className="sr-only">Members only</span>
          </span>
        )}
      </Link>
    </li>
  );
}

/** Lisa's in-person classes and events. */
function LiveSessions() {
  const sessions = upcomingSessions(localToday());
  if (sessions.length === 0) return <p className="mt-6">No live classes on the calendar yet. Check back soon.</p>;
  return (
    <section className="mt-6" aria-label="Live with Lisa">
      <p style={{ color: "var(--muted)" }}>Practice in person with Lisa.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {sessions.map((s) => (
          <li key={s.id} className="rise-row">
            <span
              className="flex h-[76px] w-[76px] flex-none items-center justify-center self-start rounded-[16px]"
              style={{ backgroundColor: "var(--evergreen)" }}
            >
              <Art name="breath" className="h-14 w-14" />
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block text-base leading-snug" style={{ fontWeight: 500 }}>{s.title}</span>
              <span className="mt-1 block">{s.when}</span>
              <span className="block" style={{ color: "var(--muted)" }}>{s.location}</span>
              {s.href && (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center underline"
                  style={{ color: "var(--burgundy)", fontWeight: 500 }}
                >
                  Save my spot<span className="sr-only"> for {s.title}, {s.when}</span>
                </a>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SavedClasses({ videos, loading, isMember }: { videos: PublicClassVideo[]; loading: boolean; isMember: boolean }) {
  const { signedIn, sessionPending, ids, isLoading, isError, refetch } = useSavedClasses();
  if (sessionPending || isLoading || loading) return <ul className="mt-6"><RowSkeleton /></ul>;
  if (!signedIn) {
    return (
      <div className="rise-card mt-6 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
        <p>Sign in to keep the classes you love in one place.</p>
        <Link href="/sign-in?redirect=%2Flibrary%3Ftab%3Dsaved" className="rise-btn mt-5">Sign in</Link>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="rise-card mt-6 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
        <p>Your saved classes didn&rsquo;t load.</p>
        <button type="button" className="rise-btn mt-5" onClick={() => refetch()}>Try again</button>
      </div>
    );
  }
  const saved = ids.flatMap((id) => videos.find((v) => v.id === id) ?? []);
  if (saved.length === 0) {
    return (
      <div className="rise-card mt-6 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
        <Art name="rose" className="mx-auto w-20" />
        <p className="mt-3">Nothing saved yet. Open a class and tap Save.</p>
      </div>
    );
  }
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {saved.map((v) => <ClassRow key={v.id} v={v} locked={!v.isFree && !isMember} />)}
    </ul>
  );
}

/** Big art card at the top of For you. */
function FeatureCard({ v }: { v: PublicClassVideo }) {
  return (
    <Link
      href={`/library/${v.id}`}
      className="rise-card mt-6 flex h-[320px] justify-center pt-6"
      style={{ backgroundColor: "var(--blush)" }}
    >
      <Art name="rose" className="h-48 w-48" />
      <span className="rise-glass absolute inset-x-3 bottom-3 !p-4">
        <span className="tag block" style={{ color: "var(--latte)" }}>{v.style} · {v.durationMinutes} min</span>
        <span className="mt-1 block text-lg leading-snug" style={{ fontWeight: 500 }}>{v.title}</span>
        <span className="mt-1 block text-sm opacity-90">with Lisa{v.level ? ` · ${v.level}` : ""}</span>
      </span>
    </Link>
  );
}

/** Player sheet for a library class. Native <dialog> handles focus, Escape and the backdrop. */
function ClassDialog({
  v,
  onClose,
  onLocked,
}: {
  v: PublicClassVideo;
  onClose: () => void;
  onLocked: (title: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ended, setEnded] = useState(false);
  const vertical = v.format === "vertical";
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-labelledby="class-dialog-title"
      className="m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto rounded-t-[28px] bg-white p-0 text-[var(--espresso)] backdrop:bg-[rgba(40,26,20,0.6)] sm:m-auto sm:max-w-3xl sm:rounded-[28px]"
    >
      <div className="p-4 pb-8 sm:p-6">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="rise-chip"
          >
            Close
          </button>
        </div>
        <div
          className={`relative mx-auto overflow-hidden rounded-[22px] ${
            vertical ? "aspect-[9/16] h-[min(62dvh,560px)]" : "aspect-video"
          }`}
          style={{ backgroundColor: "var(--blush)" }}
        >
          <ClassPlayer
            v={v}
            autoStart
            onLocked={() => onLocked(v.title)}
            onEnded={v.featured ? () => setEnded(true) : undefined}
          />
          {ended && <NicePractice onDismiss={() => setEnded(false)} onMembership={() => ref.current?.close()} />}
        </div>
        <p className="tag mt-5">
          {v.style} · {v.durationMinutes} min · {v.level}
        </p>
        <h2 id="class-dialog-title" className="mt-1.5 text-2xl normal-case">
          {v.title}
        </h2>
        {v.description && (
          <p className="mt-2 text-base" style={{ color: "#5a463b" }}>
            {v.description}
          </p>
        )}
      </div>
    </dialog>
  );
}

function RowSkeleton() {
  return (
    <li className="rise-row animate-pulse" aria-hidden="true">
      <span className="h-[76px] w-[76px] flex-none rounded-[16px] bg-[var(--chip)]" />
      <span className="flex-1 space-y-2">
        <span className="block h-3 w-24 rounded-full bg-[var(--chip)]" />
        <span className="block h-4 w-3/4 rounded-full bg-[var(--chip)]" />
      </span>
    </li>
  );
}

const TABS = [
  { id: "for-you", label: "For you" },
  { id: "live", label: "Live" },
  { id: "saved", label: "Saved" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function Classes() {
  const [tab, setTab] = useState<Tab>("for-you");
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("tab");
    if (TABS.some((t) => t.id === wanted)) setTab(wanted as Tab);
  }, []);
  function openTab(next: Tab) {
    setTab(next);
    window.history.replaceState(null, "", next === "for-you" ? "/library" : `/library?tab=${next}`);
  }
  const [level, setLevel] = useState("All");
  const [style, setStyle] = useState("All");
  const [duration, setDuration] = useState(durations[0]);
  const [lockedClassTitle, setLockedClassTitle] = useState<string | null>(null);
  const [openClass, setOpenClass] = useState<PublicClassVideo | null>(null);
  const { session, isMember, isPending: membershipPending } = useMembership();
  const { start } = useStartTrial();
  const triggeredTrial = useRef(false);

  function handleLocked(title: string) {
    setOpenClass(null);
    setLockedClassTitle(title);
    // Wait for the dialog to close, or the page behind it can't scroll yet.
    requestAnimationFrame(() =>
      document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" }),
    );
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

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await fetch("/api/classes");
      if (!res.ok) throw new Error("Could not load classes");
      return res.json() as Promise<{ classes: PublicClassVideo[] }>;
    },
  });
  const allVideos = data?.classes ?? [];
  const featured = allVideos.filter((v) => v.featured);
  // The library grid below shows everything else; the featured free series already has its own
  // section above, so it isn't repeated here.
  const libraryVideos = allVideos.filter((v) => !v.featured);
  // Prefer a calming class anyone can play.
  const playable = libraryVideos.filter((v) => v.available && v.isFree);
  const spotlight = playable.find((v) => /yin|restor/i.test(v.style ?? "")) ?? playable[0];
  const styles = Array.from(new Set(libraryVideos.map((v) => v.style).filter(Boolean)));

  // Links such as /library#vin-1 point at classes that only exist once the list has loaded, so the
  // browser's own jump finds nothing. Do it here instead.
  const jumped = useRef(false);
  useEffect(() => {
    if (jumped.current || !data) return;
    jumped.current = true;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, [data]);

  const filtered = useMemo(() => {
    return libraryVideos.filter((v) => {
      if (level !== "All" && v.level !== level) return false;
      if (style !== "All" && v.style !== style) return false;
      if (duration.min && v.durationMinutes < duration.min) return false;
      if (!duration.min && v.durationMinutes > duration.max) return false;
      return true;
    });
  }, [libraryVideos, level, style, duration]);

  const selectClass = "rise-chip appearance-none pr-9 bg-no-repeat bg-[position:right_0.85rem_center]";
  const chevron = {
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' stroke='%236b574b' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M1 1l4 4 4-4'/%3E%3C/svg%3E\")",
  };

  return (
    <AppShell>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">classes</h1>
          <p className="mt-2 max-w-md" style={{ color: "var(--muted)" }}>
            Breath, movement and rest, grounded in neuroscience.
          </p>
        </div>
        {!membershipPending && !session && (
          <Link
            href="/sign-in?redirect=%2Flibrary"
            className="rise-chip inline-flex items-center whitespace-nowrap sm:hidden"
          >
            Sign in
          </Link>
        )}
      </header>

      <div className="mt-6 flex gap-2" role="group" aria-label="Show">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => openTab(t.id)} className="rise-chip">
            {t.label}
          </button>
        ))}
      </div>

      {tab === "live" ? (
        <LiveSessions />
      ) : tab === "saved" ? (
        <SavedClasses videos={allVideos} loading={isLoading} isMember={isMember} />
      ) : isError ? (
        <div className="rise-card mt-8 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
          <Art name="breath" className="mx-auto w-20" />
          <p className="mt-3">Classes didn&rsquo;t load. Check your connection and try again.</p>
          <button type="button" onClick={() => refetch()} className="rise-btn mt-5">
            Try again
          </button>
        </div>
      ) : (
        <>
          {spotlight && <FeatureCard v={spotlight} />}
          {(isLoading || featured.length > 0) && (
            <section className="mt-8" aria-labelledby="free-series">
              <div className="flex items-baseline justify-between">
                <h2 id="free-series" className="text-2xl">grounded mornings</h2>
                <span
                  className="tag rounded-[10px] px-2.5 py-1"
                  style={{ backgroundColor: "var(--blush)", color: "var(--burgundy)" }}
                >
                  free
                </span>
              </div>
              <div className="-mx-5 mt-4 flex snap-x scroll-pl-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:gap-5 sm:scroll-pl-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                {isLoading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[9/16] w-[37%] min-w-[132px] max-w-[176px] flex-none animate-pulse rounded-[22px] sm:w-[176px]"
                        style={{ backgroundColor: "var(--chip)" }}
                      />
                    ))
                  : featured.map((v) => <SeriesCard key={v.id} v={v} onOpen={() => setOpenClass(v)} />)}
              </div>
              <FreeSeriesEmailCapture />
            </section>
          )}

          {/* Browsing never requires an account; a locked class only asks someone to join when
              they open it. */}
          <section className="mt-12" aria-labelledby="full-library">
            <h2 id="full-library" className="text-2xl">full library</h2>
            <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
              {durations.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  aria-pressed={duration.label === d.label}
                  onClick={() => setDuration(d)}
                  className="rise-chip whitespace-nowrap"
                >
                  {d.label}
                </button>
              ))}
              <select
                aria-label="Level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className={selectClass}
                style={chevron}
              >
                <option value="All">All levels</option>
                {levels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <select
                aria-label="Style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className={selectClass}
                style={chevron}
              >
                <option value="All">All styles</option>
                {styles.map((s) => (
                  <option key={s} value={s!}>{s}</option>
                ))}
              </select>
            </div>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => <RowSkeleton key={i} />)
                : filtered.map((v) => (
                    <ClassRow
                      key={v.id}
                      v={v}
                      locked={!v.isFree && !isMember && !membershipPending}
                    />
                  ))}
            </ul>
            {!isLoading && filtered.length === 0 && (
              <div className="rise-card p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
                <Art name="sprout" className="mx-auto w-20" />
                <p className="mt-3">
                  {libraryVideos.length === 0
                    ? "New classes are on the way. Start with grounded mornings."
                    : "No classes match those filters yet."}
                </p>
                {libraryVideos.length > 0 && (
                  <button
                    type="button"
                    className="rise-btn mt-5"
                    onClick={() => {
                      setLevel("All");
                      setStyle("All");
                      setDuration(durations[0]);
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {tab === "for-you" && !isMember && !membershipPending && (
        <div className="mt-12">
          <MembershipSection lockedClassTitle={lockedClassTitle} />
        </div>
      )}

      {openClass && (
        <ClassDialog
          key={openClass.id}
          v={openClass}
          onClose={() => setOpenClass(null)}
          onLocked={handleLocked}
        />
      )}
    </AppShell>
  );
}
