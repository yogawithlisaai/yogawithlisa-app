"use client";

import { useQuery } from "@tanstack/react-query";
import { localToday } from "@/lib/dates";
import type { mapPracticeLog } from "@/lib/rows";

export const PRACTICE_LOGS_QUERY_KEY = ["mindshift", "logs"];

export type PracticeLog = ReturnType<typeof mapPracticeLog>;
type PracticeData = {
  logs: PracticeLog[];
  streaks: { currentStreak: number; longestStreak: number; totalDays: number };
};

/** Practice history and streaks. Members only, so pass enabled: false for everyone else. */
export function usePracticeLogs(enabled = true) {
  return useQuery({
    queryKey: PRACTICE_LOGS_QUERY_KEY,
    enabled,
    queryFn: async (): Promise<PracticeData> => {
      const res = await fetch(`/api/mindshift/logs?today=${localToday()}`);
      if (!res.ok) throw new Error("Could not load your practice");
      return res.json();
    },
  });
}
