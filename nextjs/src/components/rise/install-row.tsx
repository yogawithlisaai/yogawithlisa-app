"use client";

import { useEffect, useState } from "react";
import { Sheet } from "./sheet";

/** Shows how to put Rise on a phone's home screen. Hidden once it's already open from there. */
export function InstallRow() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setShow(!installed);
  }, []);
  if (!show) return null;
  return (
    <li className="border-b sm:hidden" style={{ borderColor: "var(--hairline)" }}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-[56px] w-full items-center justify-between px-1 text-left"
      >
        Add Rise to your home screen
        <span aria-hidden="true" style={{ color: "var(--muted)" }}>›</span>
      </button>
      {open && (
        <Sheet title="add to home screen" onClose={() => setOpen(false)}>
          <h3 className="normal-case" style={{ fontWeight: 500 }}>iPhone</h3>
          <p className="mt-1">Open this page in Safari, tap Share, then Add to Home Screen.</p>
          <h3 className="mt-5 normal-case" style={{ fontWeight: 500 }}>Android</h3>
          <p className="mt-1">Open this page in Chrome, tap the menu, then Add to Home screen or Install app.</p>
        </Sheet>
      )}
    </li>
  );
}
