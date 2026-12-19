"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Client-side redirect so TrackVisit's mount effect fires before we leave /ig. */
export function IgRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/library");
  }, [router]);

  return null;
}
