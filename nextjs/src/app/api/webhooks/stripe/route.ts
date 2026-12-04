import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { upsertFromSubscription, provisionSubscriberFromCheckoutSession } from "@/lib/billing/provision";

export const dynamic = "force-dynamic";

/**
 * Stripe → public.subscriptions. A subscription created for a signed-in visitor already carries
 * subscription_data.metadata.user_id (set in /api/billing/checkout). A subscription from the
 * card-first, signed-out flow has no user_id yet at checkout time — provisionSubscriberFromCheckoutSession
 * creates/links the account and backfills that metadata, so this is reliable even if the
 * visitor closes the tab before /welcome loads. Writes via createAdminClient() (bypasses RLS),
 * same pattern as src/app/api/webhooks/auth-confirmed/route.ts.
 */

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return Response.json({ message: "Missing signature" }, { status: 400 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return Response.json({ message: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription" || !session.subscription) break;
      const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
      const sub = await getStripe().subscriptions.retrieve(subId);
      if (sub.metadata.user_id) {
        await upsertFromSubscription(sub, sub.metadata.user_id);
      } else {
        await provisionSubscriberFromCheckoutSession(session.id);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      if (sub.metadata.user_id) await upsertFromSubscription(sub, sub.metadata.user_id);
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (customerId) {
        await createAdminClient()
          .from("subscriptions")
          .update({ status: "past_due", updated_at: new Date().toISOString() })
          .eq("stripe_customer_id", customerId);
      }
      break;
    }
    default:
      break;
  }

  return Response.json({ received: true });
}
