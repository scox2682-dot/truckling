"use client";

import Image from "next/image";
import { useState } from "react";
import { count } from "@/lib/count";
import { track } from "@/lib/ga";
import Mascot from "./Mascot";

// Nothing loads from YouTube until someone presses play. Keeps pages fast and visits private.
export default function VideoPlayer({ id, title, wide = false, cover }: { id: string; title: string; wide?: boolean; cover?: string }) {
  const [playing, setPlaying] = useState(false);
  const shape = wide ? "video video-wide" : "video";
  if (playing) {
    return (
      <iframe
        className={shape}
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" className={`${shape} video-cover${cover ? " video-art" : ""}`} onClick={() => { count("video_play"); track("youtube_click", { action: "play", video: id }); setPlaying(true); }} aria-label={`Play video: ${title}`}>
      {cover ? (
        <Image src={cover} alt="" fill sizes="300px" loading="eager" />
      ) : (
        <>
          <Mascot pose="thumbsUp" size={120} decorative />
          <span className="video-title">{title}</span>
        </>
      )}
      <span className="btn">▶ Play</span>
    </button>
  );
}
