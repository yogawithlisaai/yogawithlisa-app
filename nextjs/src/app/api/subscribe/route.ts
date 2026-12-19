import { subscribeToAudience } from "@/lib/resend-audience";

// The footer and popup newsletter forms on the static marketing site (yogawithlisarose.com)
// call this route cross-origin, since that site has no server of its own to hold the Resend key.
const ALLOWED_ORIGINS = new Set([
  "https://www.yogawithlisarose.com",
  "https://yogawithlisarose.com",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function corsHeaders(origin: string | null) {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: Request) {
  const headers = corsHeaders(req.headers.get("origin"));
  if (!headers) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get("origin"));
  if (!headers) return Response.json({ message: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  // Hidden honeypot field: real visitors never fill it in. A bot that does gets a
  // fake success response instead of an error, so it doesn't learn to adapt.
  const honeypot = typeof body?.company === "string" ? body.company.trim() : "";

  if (honeypot) {
    return Response.json({ ok: true }, { headers });
  }

  if (!EMAIL_RE.test(email)) {
    return Response.json(
      { ok: false, message: "Please enter a valid email address." },
      { status: 400, headers },
    );
  }

  const result = await subscribeToAudience(email);
  if (!result.subscribed && !result.simulated) {
    return Response.json(
      { ok: false, message: "Something went wrong. Please try again." },
      { status: 500, headers },
    );
  }

  return Response.json({ ok: true }, { headers });
}
