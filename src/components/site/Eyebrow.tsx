/** Section label above a heading (Norm Yacht pattern: bold, uppercase, accent colour). */
export function Eyebrow({ children, tone = "dark", className = "" }: { children: React.ReactNode; tone?: "dark" | "light"; className?: string }) {
  return <p className={`eyebrow ${tone === "light" ? "text-gold" : "text-gold-ink"} ${className}`}>{children}</p>;
}

/** Centred section heading with label, title, optional subtitle and the gradient divider. */
export function SectionHeading({
  label,
  title,
  subtitle,
  id,
  tone = "dark",
  align = "center",
}: {
  label: string;
  title: string;
  subtitle?: string;
  id?: string;
  tone?: "dark" | "light";
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "mb-14 text-center" : "mb-10"}>
      <Eyebrow tone={tone} className="mb-3">{label}</Eyebrow>
      <h2 id={id} className={`display-2 ${tone === "light" ? "text-white" : "text-neutral-900"}`}>{title}</h2>
      {subtitle ? <p className={`mt-4 max-w-2xl ${centered ? "mx-auto" : ""} ${tone === "light" ? "text-neutral-400" : "text-neutral-600"}`}>{subtitle}</p> : null}
      <div aria-hidden="true" className={`section-divider mt-6 w-20 ${centered ? "mx-auto" : ""}`} />
    </div>
  );
}

/**
 * Two-line section heading: a pill label, the statement split at its dash or
 * colon ("From refit to new construction — everything your yacht needs"),
 * the second half set in gold.
 */
export function SplitHeading({ label, title, id }: { label: string; title?: string; id?: string }) {
  // Label only: the pill itself is the section heading.
  if (!title) {
    return (
      <div className="mb-12 text-center">
        <h2
          id={id}
          className="inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-white px-6 py-2 text-sm font-bold uppercase tracking-[0.25em] text-gold-ink shadow-sm"
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
          {label}
        </h2>
      </div>
    );
  }
  const m = title.match(/^(.+?)\s+[—:]\s+(.+)$/);
  return (
    <div className="mb-14 text-center">
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-gold-ink shadow-sm">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
        {label}
      </p>
      <h2 id={id} className="mx-auto max-w-4xl text-balance text-3xl font-black leading-[1.1] tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
        {m ? (
          <>
            <span className="block">{m[1]}</span>
            <span className="mt-1 block bg-gradient-to-r from-gold-dark via-gold to-gold-dark bg-clip-text text-transparent">{m[2]}</span>
          </>
        ) : (
          title
        )}
      </h2>
    </div>
  );
}
