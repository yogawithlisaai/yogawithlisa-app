"use client";

import { useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/rise/sheet";

const PHASES = ["Breathe in", "Hold", "Breathe out", "Hold"];
const SECONDS = 4;
const ROUND = PHASES.length * SECONDS;

/** Box breathing: in 4, hold 4, out 4, hold 4. Free for everyone, no AI involved. */
export function BreathSheet({ rounds, onClose }: { rounds: number; onClose: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const base = useRef(0);
  const total = rounds * ROUND;
  const done = elapsed >= total;

  useEffect(() => {
    if (!running) return;
    // Measured from the clock, so a slow or background tab can't drift.
    const start = Date.now() - base.current * 1000;
    const timer = setInterval(() => {
      const next = Math.min(total, Math.floor((Date.now() - start) / 1000));
      base.current = next;
      setElapsed(next);
      if (next >= total) setRunning(false);
    }, 200);
    return () => clearInterval(timer);
  }, [running, total]);

  const phase = Math.floor((elapsed % ROUND) / SECONDS);
  const count = SECONDS - (elapsed % SECONDS);
  const large = running && (phase === 0 || phase === 1);

  function restart() {
    base.current = 0;
    setElapsed(0);
    setRunning(true);
  }

  return (
    <Sheet title="box breathing" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-64 w-64 items-center justify-center">
          <div
            className="flex h-40 w-40 items-center justify-center rounded-[44px] ease-in-out motion-reduce:!scale-100 motion-reduce:transition-none"
            style={{
              backgroundColor: "var(--burgundy)",
              color: "var(--paper)",
              transform: large ? "scale(1.4)" : "scale(1)",
              transition: `transform ${SECONDS}s`,
            }}
          >
            <span className="text-5xl" aria-hidden="true">{done ? "✓" : running || elapsed ? count : SECONDS}</span>
          </div>
        </div>
        <p className="text-2xl" aria-live="polite">
          {done ? "Nicely done." : running ? PHASES[phase] : elapsed ? "Paused" : "Ready when you are"}
        </p>
        <p className="tag mt-2">
          {done ? `${rounds} rounds` : `round ${Math.min(rounds, Math.floor(elapsed / ROUND) + 1)} of ${rounds}`}
        </p>
        <button
          type="button"
          className="rise-btn mt-6 w-full"
          onClick={() => (done ? restart() : setRunning((r) => !r))}
        >
          {done ? "Go again" : running ? "Pause" : elapsed ? "Continue" : "Start"}
        </button>
        <p className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
          Skip the holds if they feel uncomfortable, and stop if you feel dizzy.
        </p>
      </div>
    </Sheet>
  );
}
