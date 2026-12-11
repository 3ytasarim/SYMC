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

// Page banners: the wave of the original symc.com.tr inner pages, 1:1 — five white
// layers (5–30 % and solid) in a 1000 × 300 box, turned upside down and hung from the
// top edge at a fixed 150 px height, still (not drifting).
const CRISP_PATHS = [
  { d: "M1014 264V386H206L34 300C34 300 344.42 277.16 436 221C542 156 590 160 704 209C811 255 899.11 214.94 979 346L1014 264Z", opacity: 0.05 },
  { d: "M-302 55C-302 55 -66.73 263.25 50 214C178 160 283 116 353 141C445.68 174.1 534.28 256.19 588 249C692.9 235 764.52 75.94 855 131C940.61 183.09 1000 254 1000 254V328L-306 338L-302 55Z", opacity: 0.1 },
  { d: "M-286 255C-286 255 -72 152 52 126C176 100 255 155 436 227C581.57 284.91 614.7 277.79 708 227C787 184 1009 3.0001 1093 164C1146 265.63 1031 293 1031 293L924 377L-288 389L-286 255Z", opacity: 0.15 },
  { d: "M-24 69C-24 69 275.68 370.66 389 314C397 310 622 316 673 356C690.47 369.7 845 224 890 182C944.8 130.85 1018 92 1078 143C1154.12 207.7 1196 242 1196 242L1184 374L-28 386L-24 69Z", opacity: 0.3 },
  { d: "M-12 201C-12 201 58 284 182 258C306 232 342.29 221.23 456 264C565 305 640.82 288.36 721 249C776 222 837.5 191.31 935 253C984 284 1030 279 1030 279L1024 430L-12 440V201Z", opacity: 1 },
];

export function HeroWaves({ className = "", variant = "soft" }: { className?: string; variant?: "soft" | "crisp" }) {
  if (variant === "crisp") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${className}`}>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full rotate-180">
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
