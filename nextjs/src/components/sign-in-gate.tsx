"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/use-session";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

const DISMISS_STORAGE_KEY = "ywlr-sign-in-gate-dismissed-until";
const DISMISS_DAYS = 5;

function isDismissed() {
  if (typeof window === "undefined") return false;
  const until = Number(window.localStorage.getItem(DISMISS_STORAGE_KEY) ?? 0);
  return Date.now() < until;
}

function remember() {
  const until = Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000;
  window.localStorage.setItem(DISMISS_STORAGE_KEY, String(until));
}

/**
 * Soft, dismissible sign-in prompt. Renders nothing for signed-in or pending sessions, and never
 * covers pricing/trial CTAs rendered by the caller outside `children` (those always stay visible
 * and ungated — see classes/mindshift pages). For a signed-out visitor who hasn't dismissed it
 * recently, scrolling past `sentinelRef` (an empty marker placed by the caller, further down the
 * page than the trial CTA) blurs `children` and shows a closable dialog. It can be dismissed by
 * the X button, Escape, or clicking the backdrop, at which point it's remembered for a few days
 * and the page is left fully scrollable.
 */
export function SignInGate({
  sentinelRef,
  headline,
  copy,
  children,
}: {
  sentinelRef: RefObject<HTMLElement>;
  headline: string;
  copy: string;
  children: ReactNode;
}) {
  const { session, isPending } = useSession();
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const gatedRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLAnchorElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDismissed(isDismissed());
  }, []);

  useEffect(() => {
    if (isPending || session || dismissed) return;

    function onScroll() {
      const el = sentinelRef.current;
      if (!el) return;
      if (el.getBoundingClientRect().bottom < 0) {
        setActive(true);
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPending, session, dismissed, sentinelRef]);

  useEffect(() => {
    const el = gatedRef.current as (HTMLDivElement & { inert: boolean }) | null;
    if (el) el.inert = active;
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [active]);

  function dismiss() {
    remember();
    setDismissed(true);
    setActive(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      dismiss();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const redirect = encodeURIComponent(pathname || "/");

  return (
    <div className="relative">
      <div ref={gatedRef} className={active ? "pointer-events-none select-none blur-md" : undefined}>
        {children}
      </div>

      {active && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sign-in-gate-heading"
          aria-describedby="sign-in-gate-copy"
          onKeyDown={handleKeyDown}
          onClick={(e) => {
            if (e.target === e.currentTarget) dismiss();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5"
        >
          <div className="relative w-full max-w-sm rounded-[20px] border border-[var(--color-line)] bg-white p-8 text-center shadow-xl">
            <button
              ref={closeRef}
              type="button"
              onClick={dismiss}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-lg text-[var(--color-ink-soft)] hover:bg-[var(--color-cream)] hover:text-[var(--color-ink)]"
            >
              ×
            </button>
            <h2 id="sign-in-gate-heading" className="font-serif text-2xl text-[var(--color-ink)]">
              {headline}
            </h2>
            <p id="sign-in-gate-copy" className="mt-2 text-sm text-[var(--color-ink-soft)]">
              {copy}
            </p>
            <Link
              ref={primaryRef}
              href={`/sign-up?redirect=${redirect}`}
              className="mt-6 block w-full rounded-full bg-[var(--color-ink)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:opacity-90"
            >
              Create a free account
            </Link>
            <Link
              href={`/sign-in?redirect=${redirect}`}
              className="mt-4 block text-sm font-semibold text-[var(--color-ink)] hover:underline"
            >
              Log in
            </Link>
            <button type="button" onClick={dismiss} className="mt-4 block w-full text-xs text-[var(--color-ink-soft)] hover:underline">
              Not now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
