"use client";

import Link from "next/link";
import { usePracticeLogs } from "../hooks/use-practice-logs";
import { localToday } from "@/lib/dates";

function lastSevenDays(): { iso: string; letter: string }[] {
  const now = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { iso: localToday(d), letter: "SMTWTFS"[d.getDay()] };
  });
}

/** Current streak and the last seven days. Links to the full practice history. */
export function StreakCard() {
  const { data, isError } = usePracticeLogs();
  if (isError) return null;
  const practiced = new Set((data?.logs ?? []).map((l) => l.date));
  const streak = data?.streaks.currentStreak ?? 0;
  return (
    <Link href="/practice" className="rise-card block p-5" style={{ backgroundColor: "var(--paper)" }}>
      <span className="tag">practice streak</span>
      <span className="mt-1 block text-2xl">
        {!data ? "…" : streak === 0 ? "Today is a good day to begin" : `${streak} ${streak === 1 ? "day" : "days"}`}
      </span>
      <span className="mt-4 grid grid-cols-7 gap-2" suppressHydrationWarning>
        {lastSevenDays().map((d) => (
          <span key={d.iso} className="text-center">
            <span
              className="mx-auto block h-7 w-7 rounded-full"
              style={{ backgroundColor: practiced.has(d.iso) ? "var(--burgundy)" : "var(--sand)" }}
            />
            <span className="tag mt-1 block" style={{ letterSpacing: 0 }}>{d.letter}</span>
            <span className="sr-only">{practiced.has(d.iso) ? "practiced" : "no practice logged"}</span>
          </span>
        ))}
      </span>
    </Link>
  );
}
