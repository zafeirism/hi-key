"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { markHeroReady } from "@/lib/hero-ready";

interface HeroVideoProps {
  src: string;
  poster: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Above-the-fold video. Unlike LazyVideo, `src` and `autoPlay` are in the
 * server-rendered HTML, so the browser starts downloading and playing it
 * while parsing the page instead of waiting for JavaScript to hydrate.
 */
export function HeroVideo({ src, poster, width, height, className }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [userOptedIn, setUserOptedIn] = useState(false);

  // The video may already be playable by the time this hydrates.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) markHeroReady();
  }, []);

  // Respect reduced motion; otherwise pause while off-screen to save CPU.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reducedMotion && !userOptedIn) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [reducedMotion, userOptedIn]);

  return (
    <div className={`relative ${className ?? ""}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        width={width}
        height={height}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={markHeroReady}
        onError={markHeroReady}
        className="h-full w-full object-cover"
      />

      {reducedMotion && !userOptedIn && (
        <button
          type="button"
          aria-label="Play video demonstration"
          onClick={() => setUserOptedIn(true)}
          className="absolute inset-0 flex items-center justify-center bg-black/30"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <svg width="24" height="28" viewBox="0 0 24 28" fill="none" aria-hidden="true">
              <path d="M2 2L22 14L2 26V2Z" fill="white" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
