/**
 * Layered waves hanging from the top edge of the hero (as on the original
 * symc.com.tr banner), drifting slowly. Each layer is drawn two periods wide
 * and slides by one period, so the animation loops without a seam. Static
 * with reduced motion. Decorative.
 */

const WIDTH = 2880; // two periods of 1440
const HEIGHT = 120;

/** A filled band from the top edge down to a periodic wave (integers only: stable server HTML). */
function wavePath(base: number, amp: number, periods: number, phase: number, amp2 = 0) {
  const pts: string[] = [];
  for (let x = 0; x <= WIDTH; x += 24) {
    const t = (x / WIDTH) * Math.PI * 2 * periods;
    const y = base + amp * Math.sin(t + phase) + amp2 * Math.sin(2 * t + phase * 1.7);
    pts.push(`${x},${Math.round(y)}`);
  }
  return `M0,0 L${pts.join(" L")} L${WIDTH},0 Z`;
}

// Back to front: deeper, translucent layers behind; the front layer is opaque.
// As on symc.com.tr: one broad, gentle swell per screen width (white, lowest at the
// sides, rising in the middle) with two see-through bands trailing below it.
const LAYERS = [
  { d: wavePath(92, 18, 2, 1.9, 5), opacity: 0.22, duration: "40s" },
  { d: wavePath(70, 16, 2, 1.4, 4), opacity: 0.4, duration: "32s" },
  { d: wavePath(40, 16, 2, 1.57, 3), opacity: 1, duration: "26s" },
];

// Page banners: crisper, crossing bands (as on the original inner pages): a thin
// white crest on top and several see-through layers with clearly visible edges.
const CRISP_LAYERS = [
  { d: wavePath(92, 24, 2, 0.3, 6), opacity: 0.22, duration: "44s" },
  { d: wavePath(80, 26, 2, 2.6, 8), opacity: 0.26, duration: "38s" },
  { d: wavePath(66, 22, 2, 4.4, 6), opacity: 0.3, duration: "32s" },
  { d: wavePath(50, 20, 2, 1.2, 5), opacity: 0.34, duration: "28s" },
  { d: wavePath(24, 12, 2, 1.57, 3), opacity: 1, duration: "24s" },
];

export function HeroWaves({ className = "", variant = "soft" }: { className?: string; variant?: "soft" | "crisp" }) {
  const layers = variant === "crisp" ? CRISP_LAYERS : LAYERS;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${className}`}>
      {layers.map((layer, i) => (
        <svg
          key={i}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="hero-wave absolute left-0 top-0 h-full w-[200%]"
          style={{ ["--wave-duration" as string]: layer.duration, animationDirection: i % 2 ? "reverse" : "normal" }}
        >
          <path d={layer.d} fill="currentColor" fillOpacity={layer.opacity} />
        </svg>
      ))}
    </div>
  );
}
