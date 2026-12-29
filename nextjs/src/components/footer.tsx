"use client";

import Link from "next/link";
import { wellnessTrackerEnabled } from "@/lib/feature-flags";
import { useSession } from "@/lib/use-session";

const WORK_WITH_LISA_URL = "https://yogawithlisarose.com/book.html";

export function Footer() {
  const { session, supabase } = useSession();

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <footer style={{ backgroundColor: "var(--espresso)", color: "var(--paper)" }}>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-16 sm:px-6 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <p className="lowercase" style={{ fontFamily: "var(--font-sans)", fontWeight: 300, fontSize: "1.5rem" }}>
            rise by yoga with lisa rose
          </p>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: "rgba(248,244,239,0.6)" }}>
            helping you find stillness in a loud world, one grounded practice at a time.
          </p>
          <div className="mt-5 flex gap-4">
            <a
              href="https://www.instagram.com/yogawithlisarose"
              target="_blank"
              rel="noreferrer"
              aria-label="Yoga with Lisa Rose on Instagram"
              className="hover:opacity-80"
              style={{ color: "rgba(248,244,239,0.6)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com/@yogawithlisarose"
              target="_blank"
              rel="noreferrer"
              aria-label="Yoga with Lisa Rose on YouTube"
              className="hover:opacity-80"
              style={{ color: "rgba(248,244,239,0.6)" }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="2.5" y="5.5" width="19" height="13" rx="4" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 9.5 15 12l-4.5 2.5v-5Z" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <div>
            <p className="label mb-4" style={{ color: "rgba(248,244,239,0.4)" }}>
              01 · explore
            </p>
            <ul className="space-y-3 text-sm" style={{ color: "rgba(248,244,239,0.75)" }}>
              <li><Link href="/library" className="hover:opacity-80">classes</Link></li>
              <li><Link href="/pricing" className="hover:opacity-80">pricing</Link></li>
              <li><Link href="/community" className="hover:opacity-80">community</Link></li>
              <li><Link href="/recipes" className="hover:opacity-80">recipes</Link></li>
              <li><Link href="/practice" className="hover:opacity-80">my practice</Link></li>
              {wellnessTrackerEnabled && (
                <li><Link href="/wellness" className="hover:opacity-80">wellness</Link></li>
              )}
            </ul>
          </div>
          <div>
            <p className="label mb-4" style={{ color: "rgba(248,244,239,0.4)" }}>
              02 · connect
            </p>
            <ul className="space-y-3 text-sm" style={{ color: "rgba(248,244,239,0.75)" }}>
              <li><a href={WORK_WITH_LISA_URL} className="hover:opacity-80">ways to work with me</a></li>
              <li><Link href="/privacy" className="hover:opacity-80">privacy</Link></li>
              <li><Link href="/terms" className="hover:opacity-80">terms</Link></li>
              {session && (
                <li>
                  <button onClick={handleSignOut} className="hover:opacity-80">
                    sign out
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div
        className="border-t px-5 py-6 text-center text-xs sm:px-6"
        style={{ borderColor: "rgba(248,244,239,0.1)", color: "rgba(248,244,239,0.4)" }}
      >
        © 2027 Lisa Eshun-Wilson and Associates, LLC, dba Yoga with Lisa Rose.
      </div>
    </footer>
  );
}
