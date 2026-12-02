import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const path = typeof body?.path === "string" ? body.path : "";
  const source = typeof body?.source === "string" ? body.source : "";

  if (!path || !source) {
    return Response.json({ message: "path and source are required" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("page_visits").insert({ path, source });
  if (error) return Response.json({ message: error.message }, { status: 500 });

  return Response.json({ ok: true });
}
