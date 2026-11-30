"use client";

import { useEffect, useRef } from "react";

/**
 * Background parallax as on the original symc.com.tr banners: the photo moves
 * slower than the page, so it seems to stay in place while the content scrolls
 * over it instead of sliding away. Meant for bands at the top of the page.
 * Off for prefers-reduced-motion.
 */
export function ParallaxLayer({ speed = 0.4, className = "", children }: { speed?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // Once the band has scrolled out of view there is nothing to move.
      const band = el.parentElement;
      if (band && band.getBoundingClientRect().bottom < -200) return;
      el.style.transform = `translate3d(0, ${Math.round(Math.max(0, y) * speed)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`absolute inset-0 will-change-transform ${className}`}>
      {children}
    </div>
  );
}
