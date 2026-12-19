"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { GoogleLogo } from "@/components/google-logo";
import { createClient } from "@/lib/supabase/client";
import { postJson } from "@/lib/fetch-json";
import { PASSWORD_MIN_LENGTH, passwordValid as checkPasswordValid, authErrorMessage, PasswordChecklist } from "@/lib/password-rules";

export default function SignUp() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/library#free-1";
  const intent = searchParams.get("intent"); // "trial" when arriving from a Start Trial button
  const plan = searchParams.get("plan") === "yearly" ? "yearly" : "monthly";
  const isTrial = intent === "trial";
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const passwordValid = checkPasswordValid(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice("");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        // Without this, Supabase's confirmation link redirects to the bare site root with an
        // unhandled ?code= param instead of exchanging it for a session via /auth/callback.
        emailRedirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectTo)}`,
      },
    });
    if (error) {
      setLoading(false);
      setError({ message: authErrorMessage(error.code), code: error.code });
      return;
    }
    // If "Confirm email" is enabled in Supabase, there's no session yet.
    if (!data.session) {
      setLoading(false);
      setNotice(
        isTrial
          ? "Check your email to confirm your account, then sign in to start your trial."
          : "Check your email to confirm your account, then sign in.",
      );
      return;
    }
    if (isTrial) {
      try {
        const checkoutData = await postJson<{ url: string }>("/api/billing/checkout", { plan });
        window.location.href = checkoutData.url;
        return;
      } catch {
        // Account was created either way — send them to the library where they can retry the trial.
        router.push("/library");
        router.refresh();
        return;
      }
    }
    setLoading(false);
    router.push(redirectTo);
    router.refresh();
  }

  async function handleGoogleSignIn() {
    setError(null);
    setGoogleLoading(true);
    const params = new URLSearchParams({ redirect: redirectTo });
    if (isTrial) {
      params.set("intent", "trial");
      params.set("plan", plan);
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?${params.toString()}`,
      },
    });
    if (error) {
      setGoogleLoading(false);
      setError({ message: authErrorMessage(error.code), code: error.code });
    }
  }

  return (
    <PageShell>
      <section className="flex min-h-[92vh] items-center justify-center bg-[var(--color-cream)] px-6 pt-24 pb-16">
        <div className="w-full max-w-md">
          <p className="label text-center">01 · sign up</p>
          <h1 className="mt-3 text-center text-3xl text-[var(--color-ink)] sm:text-4xl">
            {isTrial ? "start your 7-day trial" : "start your practice"}
          </h1>
          <p className="mt-2 text-center text-[var(--color-ink-soft)]">
            {isTrial
              ? "Create your account to begin. This is for the paid membership, not a free account."
              : "Create a free account to save your logs, streaks, and check-ins."}
          </p>

          <div
            className="mt-6 rounded-[20px] border border-[var(--color-line)] p-5 text-sm text-[var(--color-ink-soft)]"
            style={{ backgroundColor: "var(--paper)" }}
          >
            <p className="font-semibold text-[var(--color-ink)]">
              {plan === "yearly" ? "Yearly plan: $169.99/year" : "Monthly plan: $16.99/month"}
            </p>
            <ul className="mt-2 space-y-1">
              <li>• 7 days free, then {plan === "yearly" ? "$169.99/year" : "$16.99/month"}</li>
              <li>• A card is required to start the trial</li>
              <li>• Cancel anytime before the trial ends and you won&rsquo;t be charged</li>
            </ul>
            <p className="mt-3">
              Just want to try a class first?{" "}
              <Link href="/library#free-1" className="font-semibold text-[var(--color-ink)] hover:underline">
                Start the free series
              </Link>{" "}
              instead, no account needed.
            </p>
          </div>

          <div className="mt-6 rounded-[20px] border border-[var(--color-line)] p-8" style={{ backgroundColor: "var(--paper)" }}>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="btn-brand flex w-full items-center justify-center gap-3 rounded-full border border-[var(--color-line)] px-6 py-3 hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: "var(--paper)", color: "var(--color-ink)" }}
            >
              <GoogleLogo />
              {googleLoading ? "redirecting..." : "continue with google"}
            </button>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[var(--color-line)]" />
              <span className="text-xs uppercase tracking-widest text-[var(--color-ink-soft)]">or</span>
              <div className="h-px flex-1 bg-[var(--color-line)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm text-[var(--color-ink)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm text-[var(--color-ink)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Password</label>
                <input
                  type="password"
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm text-[var(--color-ink)]"
                />
                {passwordFocused && <PasswordChecklist password={password} />}
              </div>
              {error && (
                <p className="text-sm text-[#a4453a]">
                  {error.message}
                  {(error.code === "email_exists" ||
                    error.code === "user_already_exists" ||
                    error.code === "identity_already_exists") && (
                    <>
                      {" "}
                      <Link
                        href={`/sign-in?redirect=${encodeURIComponent(redirectTo)}`}
                        className="font-semibold underline"
                      >
                        Sign in instead?
                      </Link>
                    </>
                  )}
                </p>
              )}
              {notice && <p className="text-sm text-[var(--color-terracotta)]">{notice}</p>}
              <button
                type="submit"
                disabled={loading || googleLoading || !passwordValid}
                className="btn-brand w-full rounded-full px-6 py-3 hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}
              >
                {loading ? "creating account..." : isTrial ? "create account & continue" : "create account"}
              </button>
              <p className="text-center text-xs text-[var(--color-ink-soft)]">
                By creating an account you agree to our{" "}
                <Link href="/terms" className="underline hover:text-[var(--color-ink)]">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline hover:text-[var(--color-ink)]">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>

          <p className="mt-7 text-center text-sm text-[var(--color-ink-soft)]">
            Already have an account?{" "}
            <Link
              href={`/sign-in?redirect=${encodeURIComponent(redirectTo)}`}
              className="font-semibold text-[var(--color-ink)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
