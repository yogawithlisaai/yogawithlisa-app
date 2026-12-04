import { NextResponse } from "next/server";
import { provisionSubscriberFromCheckoutSession } from "@/lib/billing/provision";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ message: "Missing session_id" }, { status: 400 });

  const result = await provisionSubscriberFromCheckoutSession(sessionId);
  if (!result) return NextResponse.json({ message: "Checkout session not found" }, { status: 404 });

  // Never send the Supabase user id to the client — set-password re-derives it server-side.
  return NextResponse.json({ newUser: result.newUser, email: result.email });
}
