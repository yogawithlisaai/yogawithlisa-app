import Link from "next/link";
import { redirect } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { ManagePlanButton } from "@/components/manage-plan-button";
import { createClient } from "@/lib/supabase/server";
import { getPublicClassCatalog } from "@/lib/classes";

const ACTIVE_STATUSES = new Set(["trialing", "active"]);
const WORK_WITH_LISA_URL = "https://yogawithlisarose.com/book.html";

function planLabel(priceId: string | null) {
  if (priceId && priceId === process.env.STRIPE_PRICE_YEARLY) return "yearly plan";
  if (priceId && priceId === process.env.STRIPE_PRICE_MONTHLY) return "monthly plan";
  return "member";
}

export default async function Dashboard() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=%2Fdashboard");

  const { data: sub } = await supabase
    .from("subscriptions")
    .select("status, price_id, cancel_at_period_end")
    .eq("user_id", user.id)
    .maybeSingle();

  const isMember = !!sub && ACTIVE_STATUSES.has(sub.status);
  const name = (user.user_metadata?.name as string | undefined)?.trim();
  const firstName = name?.split(" ")[0];

  const classes = await getPublicClassCatalog(supabase);
  const suggestions = classes.filter((c) => c.available).slice(0, 3);

  return (
    <PageShell>
      <section className="px-5 pb-10 pt-28 sm:px-6 sm:pt-32" style={{ backgroundColor: "var(--paper)" }}>
        <div className="mx-auto max-w-[1200px]">
          <p className="label">01 · welcome</p>
          <h1 className="mt-3 text-3xl sm:text-4xl" style={{ color: "var(--espresso)" }}>
            hello, beautiful{firstName ? `, ${firstName}` : ""}.
          </h1>
          <Link
            href="/library"
            className="btn-brand mt-6 inline-block rounded-full px-6 py-3"
            style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}
          >
            go to the library
          </Link>
        </div>
      </section>

      <section className="px-5 pb-10 sm:px-6" style={{ backgroundColor: "var(--paper)" }}>
        <div className="mx-auto grid max-w-[1200px] gap-5 sm:grid-cols-2">
          <div className="card-brand">
            <p className="label">02 · your plan</p>
            {isMember ? (
              <>
                <p className="mt-2 text-xl" style={{ color: "var(--espresso)" }}>
                  {planLabel(sub?.price_id ?? null)}
                  {sub?.cancel_at_period_end ? " · cancels at period end" : ""}
                </p>
                <ManagePlanButton />
              </>
            ) : (
              <>
                <p className="mt-2 text-xl" style={{ color: "var(--espresso)" }}>no active plan</p>
                <Link
                  href="/pricing"
                  className="btn-brand mt-4 inline-block rounded-full px-6 py-3"
                  style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}
                >
                  see pricing
                </Link>
              </>
            )}
          </div>

          <div className="card-brand" style={{ backgroundColor: "var(--wild-rose)" }}>
            <p className="label" style={{ color: "var(--espresso)" }}>03 · community</p>
            <p className="mt-2 text-xl" style={{ color: "var(--espresso)" }}>ways to work with me</p>
            <p className="mt-2 text-sm" style={{ color: "var(--espresso)" }}>
              group classes, private sessions, retreats, and corporate wellness.
            </p>
            <a
              href={WORK_WITH_LISA_URL}
              className="btn-brand mt-4 inline-block rounded-full px-6 py-3"
              style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}
            >
              book with lisa
            </a>
          </div>
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="px-5 pb-20 sm:px-6" style={{ backgroundColor: "var(--paper)" }}>
          <div className="mx-auto max-w-[1200px]">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="label">04 · keep practicing</p>
                <h2 className="mt-2 text-2xl" style={{ color: "var(--espresso)" }}>a few classes to try</h2>
              </div>
              <Link href="/library" className="label hover:opacity-70">view the full library →</Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {suggestions.map((v) => (
                <Link key={v.id} href={`/library#${v.id}`} className="card-brand block hover:opacity-90">
                  <p className="label">{v.durationMinutes} min · {v.level}</p>
                  <p className="mt-2 text-lg" style={{ color: "var(--espresso)" }}>{v.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}
