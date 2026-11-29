import Link from "next/link";

/** Shown to anyone who isn't an active member yet — a real explainer of what MindShift AI does
 * and how to get it, instead of a skeleton that never resolves into content. */
export function MindShiftPlaceholder() {
  return (
    <div className="max-w-xl">
      <div className="overflow-hidden rounded-[20px]" style={{ border: "1px solid var(--hairline)" }}>
        <img
          src="/images/card-mindshift-default.jpg"
          alt="MindShift AI check-in screen showing a current streak and a gentle prompt to begin practice"
          className="aspect-[16/10] w-full object-cover"
        />
      </div>

      <p className="mt-6 leading-relaxed" style={{ color: "var(--muted)" }}>
        MindShift AI is your practice companion: log each session in a tap, watch your streak
        build, and get a short, personalized check-in that notices patterns, like when you tend to
        skip practice or what helps you come back, and gently suggests what to try next.
      </p>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/pricing"
          className="rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition-opacity hover:opacity-85"
          style={{ backgroundColor: "var(--espresso, #1a1a1a)" }}
        >
          Join to unlock MindShift AI
        </Link>
        <Link
          href="/classes#free-1"
          className="rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-widest"
          style={{ border: "1px solid var(--hairline)", color: "var(--espresso, #1a1a1a)" }}
        >
          Try a free class first
        </Link>
      </div>
    </div>
  );
}
