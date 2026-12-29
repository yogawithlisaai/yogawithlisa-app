"use client";

import { useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/rise/wordmark";
import { useSession } from "@/lib/use-session";

const WORK_WITH_LISA_URL = "https://yogawithlisarose.com/book.html";

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { session, supabase } = useSession();

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b"
      style={{ backgroundColor: "var(--paper)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-6">
        <a
          href="https://yogawithlisarose.com"
          className="flex items-center gap-2.5 lowercase"
          style={{ color: "var(--espresso)" }}
        >
          <Wordmark />
        </a>

        <nav className="hidden items-center gap-5 lg:flex">
          <Link href="/library" className="label hover:opacity-70">
            classes
          </Link>
          <Link href="/retreats" className="label hover:opacity-70">
            retreats
          </Link>
          <Link href="/pricing" className="label hover:opacity-70">
            pricing
          </Link>
          <a href={WORK_WITH_LISA_URL} className="label hover:opacity-70">
            ways to work with me
          </a>
          {session ? (
            <>
              <Link href="/dashboard" className="label hover:opacity-70">
                home
              </Link>
              <Link href="/community" className="label hover:opacity-70">
                community
              </Link>
              <Link href="/profile" className="label hover:opacity-70">
                profile
              </Link>
              <button type="button" onClick={handleSignOut} className="label hover:opacity-70">
                sign out
              </button>
            </>
          ) : (
            <Link href="/sign-in" className="label hover:opacity-70">
              sign in
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          className="flex items-center justify-center lg:hidden"
          style={{ color: "var(--espresso)" }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="2" y1="5" x2="18" y2="5" />
            <line x1="2" y1="10" x2="18" y2="10" />
            <line x1="2" y1="15" x2="18" y2="15" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t lg:hidden" style={{ borderColor: "var(--line)", backgroundColor: "var(--sand)" }}>
          <Link href="/library" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
            classes
          </Link>
          <Link href="/retreats" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
            retreats
          </Link>
          <Link href="/pricing" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
            pricing
          </Link>
          <a href={WORK_WITH_LISA_URL} onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
            ways to work with me
          </a>
          {session ? (
            <>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
                home
              </Link>
              <Link href="/community" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
                community
              </Link>
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
                profile
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="label block w-full px-5 py-3 text-left"
              >
                sign out
              </button>
            </>
          ) : (
            <Link href="/sign-in" onClick={() => setMenuOpen(false)} className="label block px-5 py-3">
              sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
