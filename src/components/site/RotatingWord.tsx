"use client";

import { useEffect, useState } from "react";

/**
 * Cycles through words with a blur/slide transition (first word = server
 * HTML). Decorative: the full phrase is given to screen readers separately.
 * Holds still on the first word when reduced motion is requested.
 */
/** `wordClassName` is applied to each word (needed for background-clip text effects). */
export function RotatingWord({ words, interval = 2600, wordClassName = "" }: { words: string[]; interval?: number; wordClassName?: string }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);

  return (
    <span aria-hidden="true" className="relative inline-grid">
      {words.map((w, n) => (
        <span
          key={w}
          className={`col-start-1 row-start-1 ${wordClassName} transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            n === i ? "translate-y-0 opacity-100 blur-0" : n === (i - 1 + words.length) % words.length ? "-translate-y-6 opacity-0 blur-md" : "translate-y-6 opacity-0 blur-md"
          }`}
        >
          {w}
        </span>
      ))}
    </span>
  );
}
