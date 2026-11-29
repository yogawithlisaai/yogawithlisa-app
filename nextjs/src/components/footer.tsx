"use client";

import Link from "next/link";
import { wellnessTrackerEnabled } from "@/lib/feature-flags";
import { useSession } from "@/lib/use-session";

export function Footer() {
  const { session, supabase } = useSession();

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <footer className="bg-[var(--color-dark)] text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-16 sm:px-6 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <p className="font-serif text-2xl italic lowercase text-white">yoga with lisa rose</p>
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            Helping you find <em className="italic">stillness</em> in a loud world, one grounded
            practice at a time.
          </p>
          <div className="mt-5 flex gap-4">
            <a
              href="https://www.instagram.com/yogawithlisarose"
              target="_blank"
              rel="noreferrer"
              aria-label="Yoga with Lisa Rose on Instagram"
              className="text-white/55 hover:text-white"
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
              className="text-white/55 hover:text-white"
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
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/35">Explore</p>
            <ul className="space-y-3 text-sm text-white/65">
              <li><Link href="/classes" className="hover:text-white">Classes</Link></li>
              <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/recipes" className="hover:text-white">Recipes</Link></li>
              <li><Link href="/mindshift" className="hover:text-white">MindShift</Link></li>
              {wellnessTrackerEnabled && (
                <li><Link href="/wellness" className="hover:text-white">Wellness</Link></li>
              )}
            </ul>
          </div>
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/35">Connect</p>
            <ul className="space-y-3 text-sm text-white/65">
              <li><Link href="/book" className="hover:text-white">Book with Lisa</Link></li>
              <li><a href="https://calendly.com/lisaeshunwilson/30min" target="_blank" rel="noreferrer" className="hover:text-white">Discovery Call</a></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
              {session && (
                <li>
                  <button onClick={handleSignOut} className="hover:text-white">
                    Sign out
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--color-line-dark)] px-5 py-6 text-center text-xs text-white/35 sm:px-6">
        © {new Date().getFullYear()} Yoga with Lisa. All rights reserved.
      </div>
    </footer>
  );
}
