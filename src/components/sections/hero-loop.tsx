"use client";

import { useEffect, useState } from "react";

/**
 * Muted background loop for large screens only. Never on mobile, reduced-motion
 * or data-saver connections, and only after the poster has painted.
 */
export function HeroLoop({ src }: { src: string }) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!mq.matches || connection?.saveData) return;
    const t = window.setTimeout(() => setEnabled(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  if (!enabled) return null;
  return (
    <video
      src={src}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden
      onCanPlay={() => setReady(true)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready ? "opacity-60" : "opacity-0"}`}
    />
  );
}
