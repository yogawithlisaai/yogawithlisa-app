import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Link-preview crawlers (Instagram, Facebook, Slack, etc.) fetch the page to read its og:
 * tags but don't execute JavaScript, so they never run the client-side tracker that calls
 * this route. This list is defense-in-depth for the crawlers/bots that do run JS (e.g.
 * headless-browser scrapers) so a preview fetch is never counted as a real visit.
 */
const BOT_USER_AGENT_RE =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|facebot|instagram|whatsapp|telegrambot|discordbot|linkedinbot|slackbot|slack-imgproxy|skypeuripreview|embedly|vkshare|pinterest|redditbot|applebot|ahrefsbot|semrushbot|mj12bot|petalbot|google-inspectiontool/i;

export async function POST(req: Request) {
  const userAgent = req.headers.get("user-agent") ?? "";
  if (BOT_USER_AGENT_RE.test(userAgent)) {
    return Response.json({ ok: true, skipped: "bot" });
  }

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
