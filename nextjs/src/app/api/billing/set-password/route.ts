import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { provisionSubscriberFromCheckoutSession } from "@/lib/billing/provision";
import { passwordValid } from "@/lib/password-rules";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const sessionId = typeof body?.session_id === "string" ? body.session_id : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!sessionId || !passwordValid(password)) {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const result = await provisionSubscriberFromCheckoutSession(sessionId);
  if (!result) return NextResponse.json({ message: "Checkout session not found" }, { status: 404 });
  if (!result.newUser) {
    return NextResponse.json({ message: "This account already has a password. Please sign in instead." }, { status: 409 });
  }

  await createAdminClient().auth.admin.updateUserById(result.userId, {
    password,
    user_metadata: name ? { name } : undefined,
  });

  // Signs the visitor in server-side so the response's Set-Cookie establishes the browser session.
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: result.email, password });
  if (error) return NextResponse.json({ message: "Could not sign you in. Please try signing in manually." }, { status: 500 });

  return NextResponse.json({ ok: true });
}
