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

// Page banners, as on the original inner pages: still (not drifting), one broad white
// swell on top and wide see-through bands crossing underneath with sharp edges.
// Drawn in a 1000 × 150 box, filled from the top edge down.
const CRISP_PATHS = [
  { d: "M0,0 V96 C200,62 350,46 520,50 C700,55 850,76 1000,100 V0 Z", opacity: 0.22 },
  { d: "M0,0 V70 C300,92 600,38 1000,62 V0 Z", opacity: 0.2 },
  { d: "M0,0 V42 C250,72 500,86 700,72 C820,62 900,42 1000,30 V0 Z", opacity: 0.26 },
  // Front white: on wide screens the band slides under the menu, so this edge rises
  // into the menu area in a few gentle swells and dips lowest under the logo.
  { d: "M0,0 V46 C60,62 120,72 200,70 C260,68 290,18 340,16 C390,14 430,50 470,50 C510,50 525,16 560,16 C600,16 615,42 650,42 C685,42 700,8 725,8 C755,8 765,42 790,42 C815,42 830,24 850,24 C880,24 900,46 920,46 C945,46 955,6 975,6 C990,6 996,30 1000,40 V0 Z", opacity: 1 },
];

export function HeroWaves({ className = "", variant = "soft" }: { className?: string; variant?: "soft" | "crisp" }) {
  if (variant === "crisp") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${className}`}>
        <svg viewBox="0 0 1000 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {CRISP_PATHS.map((p, i) => (
            <path key={i} d={p.d} fill="currentColor" fillOpacity={p.opacity} />
          ))}
        </svg>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${className}`}>
      {LAYERS.map((layer, i) => (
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
