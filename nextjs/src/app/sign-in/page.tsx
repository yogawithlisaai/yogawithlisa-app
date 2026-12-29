"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/rise/auth-shell";
import { GoogleLogo } from "@/components/google-logo";
import { createClient } from "@/lib/supabase/client";

export default function SignIn() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(searchParams.get("error") || "");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectTo)}`,
      },
    });
    if (error) {
      setGoogleLoading(false);
      setError(error.message ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <AuthShell title="welcome back" intro="Pick up your practice where you left off.">
          <div className="mt-8">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="rise-btn w-full gap-3 border border-[var(--color-line)] disabled:opacity-60"
              style={{ backgroundColor: "#fff", color: "var(--espresso)" }}
            >
              <GoogleLogo />
              {googleLoading ? "Redirecting…" : "Continue with Google"}
            </button>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[var(--color-line)]" />
              <span className="text-xs uppercase tracking-widest text-[var(--color-ink-soft)]">or</span>
              <div className="h-px flex-1 bg-[var(--color-line)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Email</label>
                <input
                  id="email"
                  autoComplete="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[18px] border border-[var(--color-line)] bg-white px-4 py-3 text-base text-[var(--color-ink)]"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Password</label>
                <input
                  id="password"
                  autoComplete="current-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[18px] border border-[var(--color-line)] bg-white px-4 py-3 text-base text-[var(--color-ink)]"
                />
              </div>
              {error && <p className="text-sm text-[#a4453a]">{error}</p>}
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="rise-btn w-full disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>

          <p className="mt-7 text-center text-sm text-[var(--color-ink-soft)]">
            New here?{" "}
            <Link
              href={`/sign-up?redirect=${encodeURIComponent(redirectTo)}`}
              className="font-semibold text-[var(--color-ink)] hover:underline"
            >
              Create an account
            </Link>
          </p>
    </AuthShell>
  );
}
