import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { SiteImage } from "./SiteImage";

function Photo({ image, sizes, className = "" }: { image: SiteImageData; sizes: string; className?: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-2xl bg-neutral-100 ${className}`}>
      <SiteImage image={image} sizes={sizes} fill className="object-cover" />
    </figure>
  );
}

/**
 * Plain content block as on the original symc.com.tr pages, no animation:
 *  - "split": photo on the left, text on the right;
 *  - "trio":  photo | text | photo (refit page).
 * Falls back to text only when there are no photos.
 */
export function MediaText({
  images,
  variant = "split",
  children,
}: {
  images: SiteImageData[];
  variant?: "split" | "trio";
  children: React.ReactNode;
}) {
  const [first, second] = images;
  const text = <div className="min-w-0 self-center">{children}</div>;

  if (variant === "trio" && first && second) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
        <Photo image={first} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/3] lg:aspect-[3/4]" />
        {text}
        <Photo image={second} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/3] lg:aspect-[3/4]" />
      </div>
    );
  }
  if (first) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        <Photo image={first} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3]" />
        {text}
      </div>
    );
  }
  return <div className="max-w-3xl">{children}</div>;
}
