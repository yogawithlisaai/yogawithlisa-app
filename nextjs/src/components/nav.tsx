"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/use-session";

export function Nav({ overDark = false }: { overDark?: boolean }) {
  const [scrolled, setScrolled] = useState(!overDark);
  const [menuOpen, setMenuOpen] = useState(false);
  const { session, supabase } = useSession();

  useEffect(() => {
    if (!overDark) {
      setScrolled(true);
      return;
    }
    function onScroll() {
      setScrolled(window.scrollY > 60);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overDark]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const dark = overDark && !scrolled; // dark === true means "over the dark hero", i.e. white text on transparent bg

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
      style={{ backgroundColor: dark ? "transparent" : "var(--color-taupe)" }}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5 sm:px-6">
        {session ? (
          <Link
            href="/"
            className="whitespace-nowrap font-serif text-lg italic lowercase tracking-wide transition-colors sm:text-3xl"
            style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
          >
            yoga with lisa rose
          </Link>
        ) : (
          <a
            href="https://yogawithlisarose.com"
            className="whitespace-nowrap font-serif text-lg italic lowercase tracking-wide transition-colors sm:text-3xl"
            style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
          >
            yoga with lisa rose
          </a>
        )}

        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/pricing"
            className="hidden text-xs font-semibold uppercase tracking-widest transition-colors sm:inline-block"
            style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
          >
            Pricing
          </Link>
          {session ? (
            <button
              onClick={handleSignOut}
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-widest transition-colors"
              style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
            >
              Sign out
            </button>
          ) : (
            <Link
              href="/sign-in"
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-widest transition-colors"
              style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="flex items-center justify-center sm:hidden"
            style={{ color: dark ? "var(--color-white)" : "var(--color-ink)" }}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="2" y1="5" x2="18" y2="5" />
              <line x1="2" y1="10" x2="18" y2="10" />
              <line x1="2" y1="15" x2="18" y2="15" />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t sm:hidden" style={{ borderColor: "var(--color-line)", backgroundColor: "var(--color-taupe)" }}>
          <Link
            href="/pricing"
            onClick={() => setMenuOpen(false)}
            className="block px-5 py-3 text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--color-ink)" }}
          >
            Pricing
          </Link>
        </div>
      )}
    </header>
  );
}
