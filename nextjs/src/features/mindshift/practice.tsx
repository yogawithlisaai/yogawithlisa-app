"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Art } from "@/components/rise/art";
import { Sheet } from "@/components/rise/sheet";
import { LogPracticeForm } from "./components/log-practice-form";
import { StreakCard } from "./components/streak-card";
import { PRACTICE_LOGS_QUERY_KEY, usePracticeLogs, type PracticeLog } from "./hooks/use-practice-logs";

function dayLabel(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function LogRow({ log }: { log: PracticeLog }) {
  const qc = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/mindshift/logs/${log.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRACTICE_LOGS_QUERY_KEY }),
  });
  return (
    <li className="rise-row !p-4">
      <div className="min-w-0 flex-1">
        <p className="tag">{[dayLabel(log.date), log.durationMinutes && `${log.durationMinutes} min`].filter(Boolean).join(" · ")}</p>
        <p className="mt-0.5" style={{ fontWeight: 500 }}>{log.classTitle || log.style || "Practice"}</p>
        {log.mood && <p className="text-sm" style={{ color: "var(--muted)" }}>Felt {log.mood}</p>}
        {log.notes && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{log.notes}</p>}
        {remove.isError && <p role="alert" className="text-sm" style={{ color: "var(--burgundy)" }}>That didn&rsquo;t delete. Try again.</p>}
      </div>
      <button
        type="button"
        disabled={remove.isPending}
        onClick={() => (confirming ? remove.mutate() : setConfirming(true))}
        onBlur={() => setConfirming(false)}
        className="rise-chip"
        aria-label={confirming ? "Confirm delete" : `Delete practice from ${dayLabel(log.date)}`}
      >
        {confirming ? "Delete?" : "Delete"}
      </button>
    </li>
  );
}

/** MindShift's practice log: streak, totals and history, with a form for logging by hand. */
export function Practice({ isMember }: { isMember: boolean }) {
  const { data, isPending, isError, refetch } = usePracticeLogs(isMember);
  const [adding, setAdding] = useState(false);

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-4xl sm:text-5xl">my practice</h1>
      <p className="mt-2" style={{ color: "var(--muted)" }}>Every time you come back counts.</p>

      {!isMember ? (
        <div className="rise-card mt-8 p-8 text-center" style={{ backgroundColor: "var(--blush)" }}>
          <Art name="rose" className="mx-auto w-24" />
          <p className="mt-3">Streaks, reflections and talking with Rise are part of membership.</p>
          <Link href="/pricing" className="rise-btn mt-5 w-full">See membership</Link>
        </div>
      ) : isError ? (
        <div className="rise-card mt-8 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
          <p>Your practice didn&rsquo;t load.</p>
          <button type="button" className="rise-btn mt-5" onClick={() => refetch()}>Try again</button>
        </div>
      ) : (
        <>
          <div className="mt-7"><StreakCard /></div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {[
              ["best streak", data?.streaks.longestStreak],
              ["days practiced", data?.streaks.totalDays],
            ].map(([label, value]) => (
              <div key={label} className="rise-card flex flex-col-reverse p-5" style={{ backgroundColor: "var(--paper)" }}>
                <dt className="tag">{label}</dt>
                <dd className="text-3xl">{value ?? "…"}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="rise-btn mt-4 w-full" onClick={() => setAdding(true)}>Log a practice</button>

          <h2 className="mt-10 text-2xl">history</h2>
          {isPending ? (
            <p className="mt-3" style={{ color: "var(--muted)" }}>Loading…</p>
          ) : data.logs.length === 0 ? (
            <p className="mt-3" style={{ color: "var(--muted)" }}>Nothing here yet. Your first practice will show up here.</p>
          ) : (
            <ul className="mt-4 space-y-3">{data.logs.map((l) => <LogRow key={l.id} log={l} />)}</ul>
          )}
          {adding && <Sheet title="log a practice" onClose={() => setAdding(false)}><LogPracticeForm /></Sheet>}
        </>
      )}
    </div>
  );
}
