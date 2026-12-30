"use client";

import { useRouter } from "next/navigation";
import { useSavedClasses } from "@/lib/use-saved-classes";

export function SaveButton({ classId, className = "" }: { classId: string; className?: string }) {
  const router = useRouter();
  const { signedIn, sessionPending, ids, isLoading, toggle } = useSavedClasses();
  const saved = ids.includes(classId);
  return (
    <>
      <button
        type="button"
        aria-pressed={saved}
        disabled={sessionPending || isLoading || toggle.isPending}
        onClick={() =>
          signedIn
            ? toggle.mutate({ classId, saved })
            : router.push(`/sign-in?redirect=${encodeURIComponent(`/library/${classId}`)}`)
        }
        className={`rise-chip ${className}`}
      >
        {saved ? "Saved" : "Save"}
      </button>
      {toggle.isError && (
        <span role="alert" className="text-sm" style={{ color: "var(--burgundy)" }}>That didn&rsquo;t save. Try again.</span>
      )}
    </>
  );
}
