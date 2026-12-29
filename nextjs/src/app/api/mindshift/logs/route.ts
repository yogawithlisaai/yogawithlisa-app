import { createClient } from "@/lib/supabase/server";
import { computeStreaks } from "@/lib/mindshift/streaks";
import { resolveToday } from "@/lib/dates";
import { mapPracticeLog } from "@/lib/rows";
import { isActiveMember } from "@/lib/membership";

export async function GET(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ message: "Unauthorized" }, { status: 401 });
  if (!(await isActiveMember(supabase, user.id))) {
    return Response.json({ message: "Membership required" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("practice_logs")
    .select()
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) return Response.json({ message: error.message }, { status: 500 });

  const logs = (data ?? []).map(mapPracticeLog);
  const streaks = computeStreaks(
    logs.map((l) => l.date),
    resolveToday(new URL(req.url).searchParams.get("today")),
  );
  return Response.json({ logs, streaks });
}

export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ message: "Unauthorized" }, { status: 401 });
  if (!(await isActiveMember(supabase, user.id))) {
    return Response.json({ message: "Membership required" }, { status: 403 });
  }

  const body = await req.json();
  const { data, error } = await supabase
    .from("practice_logs")
    .insert({
      user_id: user.id,
      date: resolveToday(body.date),
      class_title: body.classTitle ?? null,
      style: body.style ?? null,
      duration_minutes: body.durationMinutes ?? null,
      mood: body.mood ?? null,
      notes: body.notes ?? null,
      source: body.source ?? "manual",
    })
    .select()
    .single();
  if (error) return Response.json({ message: error.message }, { status: 500 });

  return Response.json({ log: mapPracticeLog(data) }, { status: 201 });
}
