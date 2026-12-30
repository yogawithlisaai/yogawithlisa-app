"use client";

import { useState } from "react";
import Link from "next/link";
import { ClassPlayer } from "@/components/class-player";
import { Art, artForClass } from "@/components/rise/art";
import { LogPracticeForm } from "@/features/mindshift/components/log-practice-form";
import { usePracticeLogs } from "@/features/mindshift/hooks/use-practice-logs";
import { posterUrl, type PublicClassVideo } from "@/lib/classes-client";
import { useMembership } from "@/lib/use-membership";
import { SaveButton } from "./save-button";

export function ClassDetail({ v }: { v: PublicClassVideo }) {
  const { isMember, isPending } = useMembership();
  const { data } = usePracticeLogs(isMember);
  const [playing, setPlaying] = useState(false);
  const [locked, setLocked] = useState(false);
  const [tab, setTab] = useState<"overview" | "notes">("overview");
  const needsMembership = locked || (!v.isFree && !isMember && !isPending);
  const notes = (data?.logs ?? []).filter((l) => l.classTitle === v.title);
  const poster = posterUrl(v.thumbnailKey);

  return (
    <article className="mx-auto max-w-xl">
      <div
        className={`rise-card flex justify-center ${
          !playing ? "h-[400px] pt-12" : v.format === "vertical" ? "mx-auto aspect-[9/16] max-h-[70dvh]" : "aspect-video"
        }`}
        style={{ backgroundColor: "var(--burgundy)" }}
      >
        {playing ? (
          <ClassPlayer
            v={v}
            autoStart
            onLocked={() => {
              setPlaying(false);
              setLocked(true);
            }}
            onEnded={() => setTab("notes")}
          />
        ) : (
          <>
            <Art name={artForClass(v.style) === "sprout" ? "sun" : artForClass(v.style)} className="h-48 w-48" />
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
            <Link
              href="/library"
              aria-label="Back to classes"
              className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-[14px] text-xl"
              style={{ backgroundColor: "rgba(40,26,20,0.5)", color: "var(--paper)" }}
            >
              ‹
            </Link>
            <div className="rise-glass absolute inset-x-3 bottom-3 !p-4">
              <p className="tag" style={{ color: "var(--latte)" }}>
                {v.style} · {v.isFree ? "free" : "members"}
              </p>
              <h1 className="mt-1 text-xl normal-case" style={{ fontWeight: 500 }}>{v.title}</h1>
              <p className="mt-1 text-sm opacity-90">with Lisa · {v.durationMinutes} min</p>
            </div>
          </>
        )}
      </div>
      {playing && <h1 className="mt-4 text-xl normal-case" style={{ fontWeight: 500 }}>{v.title}</h1>}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button type="button" className="rise-chip" aria-pressed={tab === "overview"} onClick={() => setTab("overview")}>Overview</button>
        <button type="button" className="rise-chip" aria-pressed={tab === "notes"} onClick={() => setTab("notes")}>Notes</button>
        <SaveButton classId={v.id} className="ml-auto" />
      </div>

      {tab === "overview" ? (
        <div className="mt-4">
          <ul className="flex flex-wrap gap-2 text-sm">
            {[`${v.durationMinutes} min`, v.level, v.bodyFocus].filter(Boolean).map((f) => (
              <li key={f} className="rounded-[14px] border px-3 py-2" style={{ borderColor: "var(--color-line)" }}>{f}</li>
            ))}
          </ul>
          {v.description && <p className="mt-4">{v.description}</p>}
          {!playing &&
            (!v.available ? (
              <p className="mt-6" style={{ color: "var(--muted)" }}>This class is coming soon.</p>
            ) : needsMembership ? (
              <>
                <p className="mt-6 text-sm" style={{ color: "var(--muted)" }}>This class is part of membership.</p>
                <Link href="/pricing" className="rise-btn mt-2 w-full">See membership</Link>
              </>
            ) : (
              <button type="button" disabled={isPending} onClick={() => setPlaying(true)} className="rise-btn mt-6 w-full">
                Start class
              </button>
            ))}
        </div>
      ) : isMember ? (
        <div className="mt-5">
          <LogPracticeForm practice={{ title: v.title, style: v.style, durationMinutes: v.durationMinutes }} />
          {notes.length > 0 && (
            <ul className="mt-6 space-y-3">
              {notes.map((n) => (
                <li key={n.id} className="rise-card p-4" style={{ backgroundColor: "var(--paper)" }}>
                  <p className="tag">{[new Date(`${n.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }), n.mood].filter(Boolean).join(" · ")}</p>
                  {n.notes && <p className="mt-1 whitespace-pre-wrap break-words">{n.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="rise-card mt-5 p-6" style={{ backgroundColor: "var(--blush)" }}>
          <p>Notes and practice streaks are part of membership.</p>
          <Link href="/pricing" className="rise-btn mt-4 w-full">See membership</Link>
        </div>
      )}
    </article>
  );
}
