import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/rise/app-shell";
import { Art } from "@/components/rise/art";
import { ManagePlanButton } from "@/components/manage-plan-button";
import { InstallRow } from "@/components/rise/install-row";
import { SignOutRow } from "@/components/rise/sign-out-row";
import { createClient } from "@/lib/supabase/server";

const ACTIVE_STATUSES = new Set(["trialing", "active"]);

const ROWS = [
  { label: "My practice streak", href: "/practice" },
  { label: "Saved classes", href: "/library?tab=saved" },
  { label: "Recipes", href: "/recipes" },
  { label: "Practice reminders", href: "/reminders" },
  { label: "Email preferences", href: "/email-preferences" },
  { label: "Ways to work with me", href: "/book" },
];

function planLabel(priceId: string | null) {
  if (priceId && priceId === process.env.STRIPE_PRICE_YEARLY) return "Yearly plan";
  if (priceId && priceId === process.env.STRIPE_PRICE_MONTHLY) return "Monthly plan";
  return "Member";
}

export default async function Profile() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fprofile");

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("status, price_id, cancel_at_period_end")
    .eq("user_id", user.id)
    .maybeSingle();
  const isMember = !!sub && ACTIVE_STATUSES.has(sub.status);
  const name = (user.user_metadata?.name as string | undefined)?.trim();
  const since = new Date(user.created_at).getFullYear();

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <header className="text-center">
          <div
            className="mx-auto flex h-28 w-28 items-center justify-center rounded-full"
            style={{ backgroundColor: "var(--blush)" }}
          >
            <Art name="rose" className="h-[88px] w-[88px]" />
          </div>
          <h1 className="mt-4 text-2xl normal-case" style={{ fontWeight: 400 }}>{name || "Your profile"}</h1>
          <p className="mt-1 break-words text-sm" style={{ color: "var(--muted)" }}>{user.email}</p>
          <p
            className="tag mt-3 inline-block rounded-[10px] px-3 py-1.5"
            style={{ backgroundColor: "var(--blush)", color: "var(--burgundy)" }}
          >
            wild rose since {since}
          </p>
        </header>

        <section className="rise-card mt-8 p-6" style={{ backgroundColor: "var(--paper)" }} aria-labelledby="plan">
          <h2 id="plan" className="tag">membership</h2>
          <p className="mb-5 mt-1.5 text-xl">
            {isMember ? planLabel(sub?.price_id ?? null) : "Free account"}
            {isMember && sub?.cancel_at_period_end && (
              <span className="block text-sm" style={{ color: "var(--muted)" }}>
                Cancels at the end of this billing period
              </span>
            )}
          </p>
          {isMember ? (
            <ManagePlanButton />
          ) : (
            <Link href="/pricing" className="rise-btn w-full sm:w-auto">See membership</Link>
          )}
        </section>

        <ul className="mt-6">
          {ROWS.map((row) => (
            <li key={row.href} className="border-b" style={{ borderColor: "var(--hairline)" }}>
              <Link href={row.href} className="flex min-h-[56px] items-center justify-between px-1">
                {row.label}
                <span aria-hidden="true" style={{ color: "var(--muted)" }}>›</span>
              </Link>
            </li>
          ))}
          <li
            className="flex min-h-[56px] items-center justify-between border-b px-1"
            style={{ borderColor: "var(--hairline)", color: "var(--muted)" }}
          >
            Connected devices
            <span className="tag">coming soon</span>
          </li>
          <InstallRow />
          <li><SignOutRow /></li>
        </ul>
      </div>
    </AppShell>
  );
}
