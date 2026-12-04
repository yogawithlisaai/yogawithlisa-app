import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe, PRICE_IDS } from "@/lib/stripe";

export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { plan } = (await req.json()) as { plan?: "monthly" | "yearly" };
  const priceId = plan === "yearly" ? PRICE_IDS.yearly : PRICE_IDS.monthly;

  const { origin } = new URL(req.url);
  const stripe = getStripe();

  // Signed-in visitor (already has a free account, or is renewing): attach the subscription to
  // their user_id immediately and land back on /library once done.
  if (user) {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: { trial_period_days: 7, metadata: { user_id: user.id } },
      payment_method_collection: "always",
      client_reference_id: user.id,
      customer_email: user.email,
      success_url: `${origin}/library?membership=success`,
      cancel_url: `${origin}/library?membership=cancelled`,
    });
    if (!session.url) return NextResponse.json({ message: "Could not start checkout" }, { status: 500 });
    return NextResponse.json({ url: session.url });
  }

  // Signed-out visitor: card-first. No account exists yet, so there's no user_id to attach —
  // /welcome creates or links the account once checkout succeeds (see provisionSubscriberFromCheckoutSession).
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: { trial_period_days: 7 },
    payment_method_collection: "always",
    success_url: `${origin}/welcome?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?membership=cancelled`,
  });

  if (!session.url) {
    return NextResponse.json({ message: "Could not start checkout" }, { status: 500 });
  }
  return NextResponse.json({ url: session.url });
}
