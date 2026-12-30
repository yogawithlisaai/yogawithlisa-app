import type { ReactNode } from "react";
import Link from "next/link";
import { Art } from "./art";

/** Quiet white screen for signing in and joining. */
export function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-md bg-white px-6 pb-12 pt-10 sm:my-10 sm:min-h-0 sm:rounded-[44px] sm:px-8">
      <Link
        href="/"
        aria-label="Rise home"
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px]"
        style={{ backgroundColor: "var(--burgundy)" }}
      >
        <Art name="sun" className="h-12 w-12" />
      </Link>
      <h1 className="mt-6 text-center text-3xl">{title}</h1>
      <p className="mt-2 text-center" style={{ color: "var(--muted)" }}>{intro}</p>
      {children}
    </main>
  );
}
