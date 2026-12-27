"use client";

import { useEffect, useRef, useState } from "react";
import MuxPlayer from "@mux/mux-player-react";
import { posterUrl, type PublicClassVideo } from "@/lib/classes-client";
import { Art, artForClass } from "@/components/rise/art";

type VideoUrlResponse =
  | { kind: "direct"; url: string }
  | { kind: "youtube"; videoId: string }
  | { kind: "mux"; playbackId: string; token: string };

export function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="3" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/**
 * Fetches a playable URL/token only when the visitor presses play, instead of on mount — the API
 * route decides then whether this class is free, a member, or neither, so no player ever holds a
 * private video's URL/token until this class is actually pressed play on.
 */
export function ClassPlayer({
  v,
  onLocked,
  onEnded,
  onPlay,
  autoStart = false,
}: {
  v: PublicClassVideo;
  onLocked?: () => void;
  onEnded?: () => void;
  onPlay?: () => void;
  /** Start as soon as this mounts. Only for a player opened by the visitor's own tap. */
  autoStart?: boolean;
}) {
  const [playback, setPlayback] = useState<VideoUrlResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "locked">("idle");
  const autoStarted = useRef(false);

  // Shown under the poster, so a slow or missing image reads as artwork rather than a broken box.
  const posterPlaceholder = (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: "var(--blush)" }}>
      <Art name={artForClass(v.style)} className="w-3/5 max-w-[160px]" />
    </div>
  );

  useEffect(() => {
    if (!autoStart || autoStarted.current) return;
    autoStarted.current = true;
    void handlePlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  if (!v.available) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--blush)]">
        {posterPlaceholder}
        <img
          src={posterUrl(v.thumbnailKey)}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40 transition-opacity duration-300"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span className="label relative z-10 rounded-full px-4 py-1.5" style={{ backgroundColor: "var(--paper)" }}>
          coming soon
        </span>
      </div>
    );
  }

  async function handlePlay() {
    if (playback || status === "loading") return;
    setStatus("loading");
    onPlay?.();
    try {
      const res = await fetch(`/api/classes/${v.id}/video-url`);
      if (res.status === 401 || res.status === 403) {
        setStatus("locked");
        onLocked?.();
        return;
      }
      if (!res.ok) throw new Error("request failed");
      const data = (await res.json()) as VideoUrlResponse;
      setPlayback(data);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  if (playback?.kind === "mux") {
    return (
      <MuxPlayer
        playbackId={playback.playbackId}
        tokens={{ playback: playback.token }}
        poster={posterUrl(v.thumbnailKey)}
        autoPlay
        preload="auto"
        onEnded={onEnded}
        style={{ height: "100%", width: "100%" }}
      />
    );
  }

  if (playback?.kind === "youtube") {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${playback.videoId}?autoplay=1`}
        title={v.title}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (playback?.kind === "direct") {
    return (
      <video
        src={playback.url}
        poster={posterUrl(v.thumbnailKey)}
        controls
        autoPlay
        playsInline
        preload="auto"
        onEnded={onEnded}
        className="h-full w-full"
      >
        Your browser does not support video playback.
      </video>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={status === "loading"}
      aria-label={`Play ${v.title}`}
      className="group relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--blush)]"
    >
      {posterPlaceholder}
      <img
        src={posterUrl(v.thumbnailKey)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      {!v.isFree && (
        <span className="absolute left-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white" aria-hidden="true">
          <LockIcon />
        </span>
      )}
      <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-lg">
        {status === "loading" ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-ink)] border-t-transparent" />
        ) : (
          <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true">
            <path d="M17 10L0.5 19.5V0.5L17 10Z" fill="var(--color-ink)" />
          </svg>
        )}
      </span>
      {status === "error" && (
        <span className="absolute inset-x-3 bottom-3 z-10 rounded-xl bg-black/70 px-3 py-2 text-center text-xs text-white">
          Could not load this video. Please try again.
        </span>
      )}
      {status === "locked" && (
        <span className="absolute inset-x-3 bottom-3 z-10 rounded-xl bg-black/70 px-3 py-2 text-center text-xs lowercase text-white">
          subscribe to unlock the full library
        </span>
      )}
    </button>
  );
}
