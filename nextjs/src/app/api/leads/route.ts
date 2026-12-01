import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/resend";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Low-friction email capture for anonymous free-series viewers (no account, no sign-in) — the
 * Grounded Mornings series otherwise has no way to invite a viewer back. Upserts on email so a
 * repeat submission (e.g. from a different device) doesn't error.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const source = typeof body?.source === "string" ? body.source : "grounded_mornings";

  if (!EMAIL_RE.test(email)) {
    return Response.json({ message: "Please enter a valid email address." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("free_series_leads")
    .upsert({ email, source }, { onConflict: "email", ignoreDuplicates: true });
  if (error) return Response.json({ message: error.message }, { status: 500 });

  await sendEmail({
    to: email,
    subject: "Your Grounded Mornings series",
    html: `<p>Thanks for practicing with Grounded Mornings. I'll let you know when new free classes go up, and tell you a bit about the full membership along the way.</p><p>Lisa</p>`,
  });

  return Response.json({ ok: true });
}
