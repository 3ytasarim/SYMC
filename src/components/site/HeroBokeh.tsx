"use client";

import { useEffect, useRef } from "react";

/**
 * Drifting light dots over the hero photo, as on the original symc.com.tr
 * banner: small sharp white specks plus a few large, soft warm bokeh discs
 * floating slowly upwards. Canvas, paused off-screen and while the tab is
 * hidden; one static frame with reduced motion. Decorative.
 */
type Dot = { x: number; y: number; r: number; vx: number; vy: number; a: number; soft: boolean; phase: number };

export function HeroBokeh({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let raf = 0;
    let visible = true;

    const seed = () => {
      const area = (w * h) / 1e6; // megapixels
      const specks = Math.round(Math.min(90, Math.max(24, area * 60)));
      const discs = Math.round(Math.min(18, Math.max(6, area * 10)));
      const rand = (a: number, b: number) => a + Math.random() * (b - a);
      dots = [
        ...Array.from({ length: specks }, () => ({
          x: rand(0, w), y: rand(0, h), r: rand(1, 2.6), vx: rand(-0.12, 0.12), vy: rand(-0.35, -0.08),
          a: rand(0.45, 0.9), soft: false, phase: rand(0, Math.PI * 2),
        })),
        ...Array.from({ length: discs }, () => ({
          x: rand(0, w), y: rand(0, h), r: rand(14, 34), vx: rand(-0.08, 0.08), vy: rand(-0.18, -0.04),
          a: rand(0.12, 0.28), soft: true, phase: rand(0, Math.PI * 2),
        })),
      ];
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const twinkle = 0.75 + 0.25 * Math.sin(t / 900 + d.phase);
        if (d.soft) {
          const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
          g.addColorStop(0, `rgba(255, 236, 196, ${d.a * twinkle})`);
          g.addColorStop(0.6, `rgba(255, 226, 170, ${d.a * 0.45 * twinkle})`);
          g.addColorStop(1, "rgba(255, 226, 170, 0)");
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${d.a * twinkle})`;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (t: number) => {
      for (const d of dots) {
        d.x += d.vx + Math.sin(t / 2400 + d.phase) * 0.08;
        d.y += d.vy;
        if (d.y < -d.r) { d.y = h + d.r; d.x = Math.random() * w; }
        if (d.x < -d.r) d.x = w + d.r;
        if (d.x > w + d.r) d.x = -d.r;
      }
      draw(t);
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw(0);
      else if (visible && !document.hidden) raf = requestAnimationFrame(step);
    };

    resize();
    start();
    const ro = new ResizeObserver(() => { resize(); start(); });
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; start(); });
    io.observe(canvas);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
