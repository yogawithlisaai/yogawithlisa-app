"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageShell } from "@/components/page-shell";
import { postJson } from "@/lib/fetch-json";
import { passwordValid, PasswordChecklist } from "@/lib/password-rules";

type WelcomeInfo = { newUser: boolean; email: string };

export default function Welcome() {
  return (
    <Suspense>
      <WelcomeContent />
    </Suspense>
  );
}

function WelcomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);

  // welcome-info is a GET, not a POST — fetch it directly instead of using postJson.
  const info = useQuery({
    queryKey: ["welcome-info-get", sessionId],
    queryFn: async (): Promise<WelcomeInfo> => {
      const res = await fetch(`/api/billing/welcome-info?session_id=${encodeURIComponent(sessionId)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Something went wrong.");
      }
      return res.json();
    },
    enabled: Boolean(sessionId),
    retry: false,
  });

  const setPasswordMutation = useMutation({
    mutationFn: () => postJson("/api/billing/set-password", { session_id: sessionId, name, password }),
    onSuccess: () => {
      router.push("/classes");
      router.refresh();
    },
  });

  if (!sessionId) {
    return (
      <PageShell>
        <WelcomeShell>
          <p className="text-center text-[var(--color-ink-soft)]">
            This page needs a checkout session to continue. If you just subscribed, use the link from your
            confirmation email, or{" "}
            <Link href="/pricing" className="font-semibold text-[var(--color-ink)] hover:underline">
              start here
            </Link>
            .
          </p>
        </WelcomeShell>
      </PageShell>
    );
  }

  if (info.isPending) {
    return (
      <PageShell>
        <WelcomeShell>
          <p className="text-center text-[var(--color-ink-soft)]">Confirming your subscription…</p>
        </WelcomeShell>
      </PageShell>
    );
  }

  if (info.isError || !info.data) {
    return (
      <PageShell>
        <WelcomeShell>
          <p className="text-center text-[var(--color-ink-soft)]">
            We couldn&rsquo;t find that checkout session.{" "}
            <Link href="/pricing" className="font-semibold text-[var(--color-ink)] hover:underline">
              Try again
            </Link>
            , or{" "}
            <Link href="/sign-in" className="font-semibold text-[var(--color-ink)] hover:underline">
              sign in
            </Link>{" "}
            if you already have an account.
          </p>
        </WelcomeShell>
      </PageShell>
    );
  }

  if (!info.data.newUser) {
    return (
      <PageShell>
        <WelcomeShell title="You already have an account">
          <p className="text-center text-[var(--color-ink-soft)]">
            {info.data.email} already has an account with us. Sign in and your new subscription will already be
            attached.
          </p>
          <Link
            href={`/sign-in?redirect=${encodeURIComponent("/classes")}`}
            className="mt-6 block w-full rounded-full bg-[var(--color-ink)] px-6 py-3 text-center text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90"
          >
            Sign in
          </Link>
        </WelcomeShell>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <WelcomeShell title="Set your password">
        <p className="mb-6 text-center text-sm text-[var(--color-ink-soft)]">
          Your membership is active. Set a password to finish creating your account.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPasswordMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Email</label>
            <input
              type="email"
              value={info.data.email}
              disabled
              className="w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-cream)] px-4 py-2.5 text-sm text-[var(--color-ink-soft)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm text-[var(--color-ink)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPasswordFocused(true)}
              className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm text-[var(--color-ink)]"
            />
            {passwordFocused && <PasswordChecklist password={password} />}
          </div>
          {setPasswordMutation.isError && (
            <p className="text-sm text-[#a4453a]">{(setPasswordMutation.error as Error).message}</p>
          )}
          <button
            type="submit"
            disabled={!passwordValid(password) || setPasswordMutation.isPending}
            className="w-full rounded-full bg-[var(--color-ink)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90 disabled:opacity-60"
          >
            {setPasswordMutation.isPending ? "Setting up your account…" : "Create account"}
          </button>
        </form>
      </WelcomeShell>
    </PageShell>
  );
}

function WelcomeShell({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="flex min-h-[92vh] items-center justify-center bg-[var(--color-cream)] px-6 pt-24 pb-16">
      <div className="w-full max-w-md">
        {title && (
          <h1 className="mb-6 text-center font-serif text-3xl text-[var(--color-ink)] sm:text-4xl">{title}</h1>
        )}
        <div className="rounded-[20px] border border-[var(--color-line)] bg-white p-8">{children}</div>
      </div>
    </section>
  );
}
