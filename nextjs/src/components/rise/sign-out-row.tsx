"use client";

import { useSession } from "@/lib/use-session";

export function SignOutRow() {
  const { supabase } = useSession();
  return (
    <button
      type="button"
      onClick={async () => {
        await supabase.auth.signOut();
        window.location.href = "/";
      }}
      className="flex min-h-[56px] w-full items-center px-1"
      style={{ color: "var(--burgundy)" }}
    >
      Sign out
    </button>
  );
}
