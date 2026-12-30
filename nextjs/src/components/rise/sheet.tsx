"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Bottom sheet on phones, centered card on larger screens. Native <dialog> handles focus and Escape. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-label={title}
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-[28px] bg-white p-0 text-[var(--espresso)] backdrop:bg-[rgba(40,26,20,0.6)] sm:m-auto sm:max-w-lg sm:rounded-[28px]"
    >
      <div className="p-5 pb-8 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="rise-chip">
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
