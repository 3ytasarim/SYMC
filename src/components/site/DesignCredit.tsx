"use client";

import { useEffect, useRef, useState } from "react";

const LABEL = "Design by 3Y Tasarım & Yazılım Hizmetleri";
const WORDS: { text: string; accent?: boolean }[] = [
  { text: "3Y Tasarım", accent: true },
  { text: "&" },
  { text: "Yazılım" },
  { text: "Hizmetleri", accent: true },
];

const TOTAL = WORDS.reduce((a, w) => a + w.text.length, 0);
/** Son harfin görünme anı (ms): gecikme + süre. */
const REVEAL_MS = (0.25 + TOTAL * 0.028 + 0.7) * 1000;

/** Alt bilgi imzası: harfler sırayla belirir, ardından vurgulu kelimelerde ışık geçer. */
export function DesignCredit() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [inView, setInView] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      setDone(true);
      return;
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setInView(true);
        timer = window.setTimeout(() => setDone(true), REVEAL_MS);
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  let n = 0;

  return (
    <a
      ref={ref}
      href="https://www.3ytasarim.com"
      target="_blank"
      rel="noopener"
      aria-label={LABEL}
      dir="ltr"
      data-inview={inView || undefined}
      className="credit group relative inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-1 text-sm"
    >
      <span aria-hidden className="credit-by text-neutral-600">
        Design by
      </span>
      <span aria-hidden className="relative inline-flex gap-[0.3em] font-semibold">
        {WORDS.map((w) => (
          <span key={w.text} className={w.accent ? (done ? "credit-shine" : "inline-flex text-[var(--credit)]") : "inline-flex text-neutral-900"}>
            {done
              ? w.text
              : Array.from(w.text).map((ch, i) => (
                  <span key={i} className="credit-ch inline-block" style={{ transitionDelay: `${0.25 + n++ * 0.028}s` }}>
                    {ch === " " ? " " : ch}
                  </span>
                ))}
          </span>
        ))}
        <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[var(--credit)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      </span>
    </a>
  );
}
