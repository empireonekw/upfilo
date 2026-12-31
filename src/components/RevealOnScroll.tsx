"use client";

import { useEffect } from "react";

/**
 * Plays a short entrance as sections come on screen. Only things still below
 * the screen are hidden first, so without JavaScript everything just shows.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>(".reveal, .reveal-group > *")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    const watcher = new IntersectionObserver((entries) => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        const el = target as HTMLElement;
        watcher.unobserve(el);
        delete el.dataset.wait;
        el.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 80 * order++, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" });
      }
    });
    for (const el of waiting) {
      el.dataset.wait = "";
      watcher.observe(el);
    }
    return () => {
      watcher.disconnect();
      for (const el of waiting) delete el.dataset.wait;
    };
  }, []);
  return null;
}
