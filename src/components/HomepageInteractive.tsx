"use client";
import { useRef, useState } from "react";
import type { Reel } from "@/lib/data";
import { openAssistant } from "@/components/Chat";

export function AskButton({
  prompt,
  className,
  children,
}: {
  prompt?: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={className} onClick={() => openAssistant(prompt)}>
      {children}
    </button>
  );
}

export function ReelStrip({ reels }: { reels: Reel[] }) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [mutedIds, setMutedIds] = useState<Record<string, boolean>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  function toggle(id: string) {
    const vid = videoRefs.current[id];
    if (!vid) return;
    if (playingId === id && !vid.paused) {
      vid.pause();
      setPlayingId(null);
      return;
    }
    if (playingId && playingId !== id) {
      const prev = videoRefs.current[playingId];
      if (prev) prev.pause();
    }
    vid.play().catch(() => {});
    setPlayingId(id);
  }

  function toggleMute(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    const vid = videoRefs.current[id];
    if (!vid) return;
    const nextMuted = !(mutedIds[id] ?? true);
    vid.muted = nextMuted;
    setMutedIds((prev) => ({ ...prev, [id]: nextMuted }));
  }

  return (
    <div className="reels" role="region" aria-label="Reels from jumpers">
      {reels.map((r) => {
        const isPlaying = playingId === r.id;
        const isMuted = mutedIds[r.id] ?? true;
        return (
          <figure
            key={r.id}
            className={`reel-card${isPlaying ? "" : " paused"}`}
            onClick={() => toggle(r.id)}
          >
            <video
              ref={(el) => {
                videoRefs.current[r.id] = el;
              }}
              src={r.video}
              poster={r.poster}
              muted={isMuted}
              loop
              playsInline
              preload="none"
              aria-label={`${r.title} in ${r.country}: ${r.caption}`}
            />
            <span className="reel-loc">
              <img src={r.flag} alt="" />
              {r.country}
            </span>
            <button
              type="button"
              className="reel-mute"
              aria-label={isMuted ? "Unmute reel" : "Mute reel"}
              onClick={(e) => toggleMute(e, r.id)}
            >
              {isMuted ? "Muted" : "Sound on"}
            </button>
            <figcaption>
              <strong>{r.title}</strong>
              <span>{r.caption}</span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
