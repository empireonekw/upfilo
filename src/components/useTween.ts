"use client";

import { useEffect, useRef, useState } from "react";

/** Glides from the last shown number to the new one. */
export function useTween(target: number, ms = 550) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = instant ? 1 : Math.min(1, Math.max(0, now - start) / ms);
      current.current = t === 1 ? target : from + (target - from) * (1 - (1 - t) ** 4);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    // A timer still fires in background tabs, where animation frames don't.
    if (instant) {
      const timer = setTimeout(() => tick(start), 0);
      return () => clearTimeout(timer);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);

  return shown;
}
