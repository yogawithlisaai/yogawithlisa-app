"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { localToday } from "@/lib/dates";
import { postJson } from "@/lib/fetch-json";
import { PRACTICE_LOGS_QUERY_KEY } from "../hooks/use-practice-logs";

const MOODS = ["Grounded", "Calm", "Energized", "Joyful", "Tired", "Stressed", "Anxious"];
const field =
  "w-full rounded-[18px] border border-[var(--color-line)] bg-white px-4 py-3 text-base placeholder:text-[var(--muted)]";

/** Log a practice by hand. Pass a class to fill in its details, or leave it off for any practice. */
export function LogPracticeForm({
  practice,
}: {
  practice?: { title: string; style?: string | null; durationMinutes?: number | null };
}) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const save = useMutation({
    mutationFn: () =>
      postJson("/api/mindshift/logs", {
        date: localToday(),
        classTitle: practice?.title ?? title.trim(),
        style: practice?.style,
        durationMinutes: practice ? practice.durationMinutes : minutes ? Number(minutes) : null,
        mood: mood?.toLowerCase(),
        notes: notes.trim() || null,
      }),
    onSuccess: () => {
      setTitle("");
      setMinutes("");
      setMood(null);
      setNotes("");
      qc.invalidateQueries({ queryKey: PRACTICE_LOGS_QUERY_KEY });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-4"
    >
      {!practice && (
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <input
            required
            maxLength={120}
            aria-label="What did you practice?"
            placeholder="What did you practice?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={field}
          />
          <input
            type="number"
            min={1}
            max={600}
            inputMode="numeric"
            aria-label="Minutes"
            placeholder="Minutes"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            className={field}
          />
        </div>
      )}
      <fieldset>
        <legend className="mb-2 text-sm" style={{ color: "var(--muted)" }}>How do you feel now?</legend>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mood === m}
              onClick={() => setMood(mood === m ? null : m)}
              className="rise-chip"
            >
              {m}
            </button>
          ))}
        </div>
      </fieldset>
      <textarea
        aria-label="Notes"
        placeholder="Anything you want to remember"
        rows={3}
        maxLength={2000}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={field}
      />
      <button type="submit" disabled={save.isPending} className="rise-btn w-full disabled:opacity-60">
        {save.isPending ? "Saving…" : "Log my practice"}
      </button>
      {save.isSuccess && <p role="status" className="text-sm">Saved. Your streak is up to date.</p>}
      {save.isError && (
        <p role="alert" className="text-sm" style={{ color: "var(--burgundy)" }}>
          That didn&rsquo;t save. Please try again.
        </p>
      )}
    </form>
  );
}
