import Link from "next/link";
import { redirect } from "next/navigation";
import { Art } from "@/components/rise/art";
import { createClient } from "@/lib/supabase/server";

/** The app's front door. Signed-in members go straight to Home; everyone else sees Welcome. */
export default async function Welcome() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col bg-white px-6 pb-8 pt-16 sm:my-10 sm:min-h-[760px] sm:rounded-[44px]">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <span
          className="flex h-28 w-28 items-center justify-center rounded-[32px] shadow-[0_16px_32px_rgba(62,42,32,0.16)]"
          style={{ backgroundColor: "var(--burgundy)" }}
        >
          <Art name="sun" className="h-20 w-20" />
        </span>
        <h1 className="mt-8 text-5xl" style={{ letterSpacing: "0.06em" }}>rise</h1>
        <p className="tag mt-3">by lisa rose</p>
        <p className="mt-4" style={{ color: "var(--muted)" }}>rise from every root.</p>
      </div>
      <div className="space-y-3">
        <Link href="/sign-in?redirect=%2Fdashboard" className="rise-btn w-full">Sign in</Link>
        <Link href="/sign-up?redirect=%2Fdashboard" className="rise-btn rise-btn-soft w-full">Join the wild roses</Link>
        <Link
          href="/library"
          className="flex min-h-[44px] items-center justify-center text-[0.9375rem]"
          style={{ color: "var(--mocha)", fontWeight: 400 }}
        >
          Try a free class
        </Link>
      </div>
      <p className="mt-4 flex justify-center gap-5 text-xs" style={{ color: "var(--muted)" }}>
        <Link href="/privacy" className="py-2">privacy</Link>
        <Link href="/terms" className="py-2">terms</Link>
      </p>
    </main>
  );
}
