"use client";
import { useEffect, useRef, useState } from "react";

/**
 * static  = poster + glow fully on (first paint, no JS, reduced motion, autoplay blocked)
 * waiting = video mounted, glow off until the video really plays
 * playing = glow flickers in sync with the headlights (CSS keyframes in globals.css)
 */
type State = "static" | "waiting" | "playing";

export function HeroVideo({ label }: { label: string }) {
  const [state, setState] = useState<State>("static");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Start only after the page has loaded, so the poster (the LCP image) is never delayed by the video.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => setState("waiting");
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    if (state !== "waiting") return;
    const video = videoRef.current;
    if (!video) return;
    // If the video never starts (battery saver, blocked autoplay), fall back to the lit poster.
    const giveUp = window.setTimeout(() => setState("static"), 3000);
    const onPlaying = () => {
      window.clearTimeout(giveUp);
      setState("playing");
    };
    video.addEventListener("playing", onPlaying, { once: true });
    video.play().catch(() => {
      window.clearTimeout(giveUp);
      setState("static");
    });
    return () => {
      window.clearTimeout(giveUp);
      video.removeEventListener("playing", onPlaying);
    };
  }, [state]);

  return (
    // The inner box keeps the video's exact 9:16 frame while covering the outer box (like object-fit: cover),
    // so the glow stays aligned with the headlights at every screen size.
    <div className="relative h-full w-full [container-type:size]">
      <div className="absolute left-1/2 top-1/2 aspect-[9/16] w-[max(100cqw,calc(100cqh*0.5625))] -translate-x-1/2 -translate-y-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/video/headlights-poster.webp"
          alt={label}
          width={720}
          height={1280}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full"
        />
        {state !== "static" && (
          <video
            ref={videoRef}
            data-testid="hero-video"
            className="absolute inset-0 h-full w-full"
            muted
            playsInline
            preload="auto"
            poster="/video/headlights-poster.webp"
            aria-hidden="true"
          >
            {/* MP4 first: at the same quality (SSIM 0.998) it is half the size of the WebM for this clip */}
            <source src="/video/headlights.mp4" type="video/mp4" />
            <source src="/video/headlights.webm" type="video/webm" />
          </video>
        )}
        <div aria-hidden="true" data-testid="hero-glow" data-state={state} className="hero-glow" />
      </div>
    </div>
  );
}
