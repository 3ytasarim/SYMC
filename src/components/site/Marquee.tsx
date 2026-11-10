import Link from "next/link";
import { SailMark } from "./Icons";

/**
 * Endless band of names (CSS animation, pauses on hover, static with reduced
 * motion). The first copy is the real list; the duplicate only closes the loop.
 */
export function Marquee({ label, items }: { label: string; items: { label: string; href: string }[] }) {
  if (!items.length) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((it) => (
        <li key={it.href} className="flex items-center">
          <Link
            href={it.href}
            tabIndex={hidden ? -1 : undefined}
            className="whitespace-nowrap px-8 text-lg font-black uppercase tracking-wider text-white/85 transition-colors hover:text-gold md:text-2xl"
          >
            {it.label}
          </Link>
          <SailMark className="h-5 w-5 shrink-0 text-gold" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={label} className="marquee overflow-hidden border-y border-white/10 bg-ink py-6">
      <div className="marquee-track" style={{ ["--marquee-duration" as string]: `${Math.max(30, items.length * 7)}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
