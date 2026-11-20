import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { SiteImage } from "./SiteImage";

/** The whole photo, never cropped, and never scaled up beyond its own width. */
function Photo({ image, sizes }: { image: SiteImageData; sizes: string }) {
  return (
    <figure className="mx-auto w-full self-start overflow-hidden rounded-2xl bg-neutral-100" style={{ maxWidth: image.width }}>
      <SiteImage image={image} sizes={sizes} className="h-auto w-full" />
    </figure>
  );
}

/**
 * Plain content block as on the original symc.com.tr pages, no animation:
 *  - "split": photo on the left, text on the right (narrow photo column for a portrait photo);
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
        <Photo image={first} sizes="(min-width: 1024px) 30vw, 100vw" />
        {text}
        <Photo image={second} sizes="(min-width: 1024px) 30vw, 100vw" />
      </div>
    );
  }
  if (first) {
    // A portrait photo gets a narrow column and leaves the room to the text.
    const portrait = first.height > first.width;
    return (
      <div className={`grid grid-cols-1 gap-8 lg:gap-14 ${portrait ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]" : "lg:grid-cols-2"}`}>
        <Photo image={first} sizes="(min-width: 1024px) 50vw, 100vw" />
        {text}
      </div>
    );
  }
  return <div className="max-w-3xl">{children}</div>;
}
