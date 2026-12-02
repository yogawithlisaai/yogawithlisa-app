"use client";

import { useEffect } from "react";
import { postJson } from "@/lib/fetch-json";

export function TrackVisit({ path, source }: { path: string; source: string }) {
  useEffect(() => {
    postJson("/api/track-visit", { path, source }).catch(() => {});
  }, [path, source]);

  return null;
}
