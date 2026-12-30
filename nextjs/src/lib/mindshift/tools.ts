import { tool } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { computeStreaks } from "./streaks";
import { getClassCatalog } from "@/lib/classes";
import { mapPracticeLog } from "@/lib/rows";
import { EVENTS } from "@/data/events";
import { INCLUDED, PRICING, WEEKS } from "@/data/retreats";
import recipesData from "@/data/recipes.json";
import { RETREAT_IDS } from "@/lib/upcoming";

/**
 * MindShift's agent tools, bound to the authenticated user's Supabase
 * client (RLS scopes every query to that user). Ported 1:1 from the original
 * Hono/Drizzle module: logPractice, getRecentActivity, suggestClasses. Rise added suggestRecipes,
 * getRetreats and startBreathing.
 */
export function buildMindShiftTools(supabase: SupabaseClient, userId: string, today: string) {
  const logPractice = tool({
    description:
      "Log a yoga practice session for the user. Call this whenever the user tells you they practiced, did a class, or wants to log their session.",
    inputSchema: z.object({
      date: z.string().optional().describe("YYYY-MM-DD, defaults to today"),
      classTitle: z.string().optional().describe("Name of the class or style practiced"),
      style: z.string().optional().describe("e.g. Vinyasa, Yin, Restorative, Hatha, Power"),
      durationMinutes: z.number().optional(),
      mood: z
        .string()
        .optional()
        .describe("How the user felt, e.g. calm, energized, stressed, tired, anxious, joyful"),
      notes: z.string().optional(),
    }),
    async execute(input) {
      const { data, error } = await supabase
        .from("practice_logs")
        .insert({
          user_id: userId,
          date: input.date ?? today,
          class_title: input.classTitle ?? null,
          style: input.style ?? null,
          duration_minutes: input.durationMinutes ?? null,
          mood: input.mood ?? null,
          notes: input.notes ?? null,
          source: "ai",
        })
        .select()
        .single();
      if (error) return { logged: false, error: error.message };
      return { logged: true, log: mapPracticeLog(data) };
    },
  });

  const getRecentActivity = tool({
    description:
      "Get the user's recent practice logs and current streak so you can give personalized recommendations based on recent activity. Does not include Wellness Dashboard check-ins — that data is a separate feature and is never sent to the model.",
    inputSchema: z.object({}),
    async execute() {
      const { data: logs } = await supabase
        .from("practice_logs")
        .select()
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .limit(14);
      const streaks = computeStreaks((logs ?? []).map((l) => l.date), today);

      return {
        logs: (logs ?? []).map(mapPracticeLog),
        streaks,
      };
    },
  });

  const suggestClasses = tool({
    description:
      "Look up classes from the library filtered by style, level, or max duration to recommend to the user.",
    inputSchema: z.object({
      style: z.string().optional(),
      level: z.enum(["Beginner", "Intermediate", "Advanced", "All Levels"]).optional(),
      maxDuration: z.number().optional().describe("Max duration in minutes"),
      mood: z.string().optional().describe("User's current mood, to match tags/description"),
    }),
    async execute({ style, level, maxDuration, mood }) {
      let filtered = (await getClassCatalog(supabase)).filter((v) => v.available);
      const all = filtered;
      if (style) filtered = filtered.filter((v) => v.style?.toLowerCase().includes(style.toLowerCase()));
      if (level) filtered = filtered.filter((v) => v.level === level);
      if (maxDuration) filtered = filtered.filter((v) => v.durationMinutes <= maxDuration);
      if (mood) {
        const m = mood.toLowerCase();
        const byMood = filtered.filter(
          (v) =>
            v.description?.toLowerCase().includes(m) ||
            v.tags?.some((t: string) => t.toLowerCase().includes(m)),
        );
        // Most classes have no mood tags yet, so a mood never narrows the list to nothing.
        if (byMood.length > 0) filtered = byMood;
      }
      const exact = filtered.length > 0;
      if (!exact) filtered = all;
      // Strip videoSource/videoRef — the client fetches playback access via /video-url, never
      // from a tool result.
      return {
        exactMatch: exact,
        matches: filtered.slice(0, 5).map(({ videoSource: _videoSource, videoRef: _videoRef, ...safe }) => safe),
      };
    },
  });

  const suggestRecipes = tool({
    description: "Find recipes from the member recipe library by ingredient, meal or goal.",
    inputSchema: z.object({
      keywords: z.array(z.string()).describe("Single words to look for, e.g. lentil, breakfast, ginger"),
    }),
    async execute({ keywords }) {
      const words = keywords.map((k) => k.toLowerCase().trim()).filter(Boolean);
      const scored = recipesData
        .map((r) => {
          const text = [r.title, r.description, ...r.tags, ...r.ingredients].join(" ").toLowerCase();
          return { r, score: words.filter((w) => text.includes(w)).length };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);
      return {
        matches: scored.slice(0, 3).map(({ r }) => ({ id: r.id, title: r.title, description: r.description, tags: r.tags })),
      };
    },
  });

  const getRetreats = tool({
    description: "Dates, places, prices and what's included for Lisa's upcoming retreats, including Bali with Aethera.",
    inputSchema: z.object({}),
    async execute() {
      const retreats = EVENTS.filter((e) => RETREAT_IDS.includes(e.id) && e.endDateISO >= today).map((e) => ({
        id: e.id,
        title: e.title,
        location: e.location,
        dates: e.dateLabel,
      }));
      return {
        retreats,
        bali: { weeks: WEEKS.map(({ title, dates, desc }) => ({ title, dates, desc })), prices: PRICING, included: INCLUDED },
      };
    },
  });

  const startBreathing = tool({
    description:
      "Offer a guided box breathing timer inside the app. Call it when breathwork would help and the user is open to it. The app shows a start button.",
    inputSchema: z.object({ rounds: z.number().int().min(1).max(20).describe("Each round takes 16 seconds. Default 4.") }),
    async execute({ rounds }) {
      return { rounds };
    },
  });

  return { logPractice, getRecentActivity, suggestClasses, suggestRecipes, getRetreats, startBreathing };
}
