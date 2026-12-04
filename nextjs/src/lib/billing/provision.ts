import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { sendEmail } from "@/lib/resend";
import { buildSetPasswordEmail } from "@/lib/email-templates/set-password";

const SITE_URL = "https://classes.yogawithlisarose.com";

/** Stripe → public.subscriptions, keyed on user_id. Shared by the webhook and the card-first
 * provisioning flow below so both write the exact same shape. */
export async function upsertFromSubscription(sub: Stripe.Subscription, userId: string) {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const priceId = sub.items.data[0]?.price.id ?? null;
  const periodEnd = sub.items.data[0]?.current_period_end;

  await createAdminClient()
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        stripe_customer_id: customerId,
        stripe_subscription_id: sub.id,
        status: sub.status,
        price_id: priceId,
        current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        cancel_at_period_end: sub.cancel_at_period_end,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
}

type ProvisionResult = { newUser: boolean; email: string; userId: string };

/**
 * Card-first signup: a visitor paid via Stripe Checkout before any Supabase account existed.
 * Creates (or links to) the Supabase account for that email, writes the subscriptions row
 * immediately (don't wait for the webhook — it may lag a few seconds behind the success_url
 * redirect), and backfills the subscription's metadata.user_id so later webhook events
 * (renewals, cancellations) resolve correctly.
 *
 * Called from both the Stripe webhook's checkout.session.completed handler (reliable even if
 * the visitor closes the tab) and /welcome's own server-side check (so the UI doesn't have to
 * wait on webhook latency). Safe to race: whichever call lands first does the real work via
 * admin.createUser's email_exists error acting as the "already provisioned" signal; the second
 * call just re-upserts the same row.
 */
export async function provisionSubscriberFromCheckoutSession(sessionId: string): Promise<ProvisionResult | null> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
  if (session.mode !== "subscription" || !session.subscription) return null;

  const sub = session.subscription as Stripe.Subscription;
  const email = session.customer_details?.email ?? session.customer_email;
  if (!email) return null;

  const supabase = createAdminClient();
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    email_confirm: true, // they paid with this email address — treat it as confirmed
  });

  let userId: string;
  let newUser: boolean;

  if (created?.user) {
    userId = created.user.id;
    newUser = true;
  } else if (createError?.code === "email_exists") {
    const { data: linked } = await supabase.auth.admin.generateLink({ type: "recovery", email });
    if (!linked?.user) return null;
    userId = linked.user.id;
    newUser = false;
  } else {
    throw createError ?? new Error("Could not create or link account for checkout session");
  }

  await upsertFromSubscription(sub, userId);
  await stripe.subscriptions.update(sub.id, { metadata: { user_id: userId } });

  if (newUser) {
    const { subject, html } = buildSetPasswordEmail(`${SITE_URL}/welcome?session_id=${sessionId}`);
    await sendEmail({ to: email, subject, html, replyTo: "lisa@yogawithlisarose.com" });
  }

  return { newUser, email, userId };
}
