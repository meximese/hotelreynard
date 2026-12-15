"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

export function MediaVideo({
  src,
  poster,
  label,
  className,
  autoplay = false,
  muted = false,
  loop = false,
  controls = true,
}: {
  src: string;
  poster?: string;
  label: string;
  className: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const minimal = autoplay && controls === false;

  useEffect(() => {
    const video = ref.current;
    if (!video || !autoplay) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!motion.matches) {
      // Browsers can block autoplay. Leave manual playback available.
      video.muted = true;
      void video.play().catch(() => {});
    }
    function onMotionChange() {
      if (motion.matches) video?.pause();
    }
    motion.addEventListener("change", onMotionChange);
    return () => motion.removeEventListener("change", onMotionChange);
  }, [autoplay]);

  function togglePlayback() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="media-video">
      <video
        ref={ref}
        className={className}
        aria-label={label}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        muted={autoplay || muted}
        loop={loop}
        controls={!minimal}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {minimal && (
        <button
          type="button"
          className="media-video__toggle"
          aria-label={playing ? "Pause video" : "Play video"}
          onClick={togglePlayback}
        >
          {playing ? (
            <PauseIcon aria-hidden weight="fill" />
          ) : (
            <PlayIcon aria-hidden weight="fill" />
          )}
        </button>
      )}
    </div>
  );
}
