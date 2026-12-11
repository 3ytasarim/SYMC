import Link from "next/link";
import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { RichText } from "./RichText";
import { SiteImage } from "./SiteImage";

/**
 * Text and photo part of the four service pages, laid out as on the original
 * symc.com.tr pages (Flatsome theme): gold 2.25rem titles, grey 1.2rem text,
 * an underlined gold "Contact" link, photos cropped to the original frames.
 */

type Props = {
  slug: string;
  title: string;
  html: string;
  highlights: string[];
  images: SiteImageData[];
  contactHref: string;
  contactLabel: string;
  highlightsLabel: string;
};

const TITLE = "text-[1.65rem] font-bold leading-[1.1] text-gold sm:text-[2.25rem]";
const BODY =
  "mt-4 !text-base !leading-[1.6] !text-[#777] sm:!text-[1.2rem] [&_h2]:mt-8 [&_h2]:!text-[1.65rem] [&_h2]:!font-bold [&_h2]:!leading-[1.1] [&_h2]:!text-gold sm:[&_h2]:!text-[2.25rem]";

function ContactLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="relative mt-6 inline-block px-1 pb-2 pt-1 text-[0.95rem] font-bold uppercase tracking-[0.03em] text-gold transition-colors after:absolute after:bottom-0 after:left-1/4 after:right-1/4 after:h-0.5 after:bg-gold/50 after:transition-all hover:text-gold-dark hover:after:left-0 hover:after:right-0"
    >
      {label}
    </Link>
  );
}

function Photo({ image, className, sizes, position = "object-center" }: { image?: SiteImageData; className: string; sizes: string; position?: string }) {
  return (
    <div className={`relative overflow-hidden bg-neutral-200 ${className}`}>
      {image ? <SiteImage image={image} alt={image.alt} fill sizes={sizes} className={`object-cover ${position}`} /> : null}
    </div>
  );
}

export function OriginalServiceBody({ slug, title, html, highlights, images, contactHref, contactLabel, highlightsLabel }: Props) {
  const [first, second] = images;
  const contact = <ContactLink href={contactHref} label={contactLabel} />;

  // Refit: photo | text | photo, the photos a little lower than the title.
  if (slug === "retrofit-refit-services") {
    return (
      <div className="mx-auto grid w-full max-w-[1820px] grid-cols-1 gap-8 px-[15px] md:pr-16 pb-16 pt-[55px] md:grid-cols-3 md:gap-[30px]">
        <Photo image={first} className="aspect-[100/61] md:mt-16" sizes="(min-width: 768px) 33vw, 100vw" />
        <div>
          {/* As on the original page: a larger gold title (Lato bold, 2.25rem × 1.3 lead). */}
          <h2 className="mb-4 text-[1.95rem] font-bold leading-[1.1] text-gold sm:text-[2.925rem]">{title}</h2>
          <RichText html={html} className={BODY} />
          {contact}
        </div>
        <Photo image={second ?? first} className="aspect-[100/61] md:mt-16" sizes="(min-width: 768px) 33vw, 100vw" />
      </div>
    );
  }

  // Project management: a narrow tall photo on the left, the text on the right.
  if (slug === "project-management-and-consultancy") {
    return (
      <div className="mx-auto grid w-full max-w-[1820px] grid-cols-1 gap-8 px-[15px] md:pr-16 pb-16 pt-[55px] lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-[30px]">
        <Photo image={first} className="h-[420px] sm:h-[580px] lg:ml-[15px]" sizes="(min-width: 1024px) 25vw, 100vw" position="object-[84%_85%]" />
        <div className="lg:ml-[11px]">
          <h2 className={TITLE}>{title}</h2>
          <RichText html={html} className={BODY} />
          {contact}
        </div>
      </div>
    );
  }

  // Yacht management: tall photo on the left, text and the two-column service list on the right.
  if (slug === "yacht-management-service") {
    const half = Math.ceil(highlights.length / 2);
    const cols = [highlights.slice(0, half), highlights.slice(half)];
    return (
      <div className="mx-auto grid w-full max-w-[1700px] grid-cols-1 items-center pb-16 pt-[55px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Photo image={first} className="h-[380px] sm:h-[520px] lg:h-[687px]" sizes="(min-width: 1024px) 42vw, 100vw" position="object-[100%_59%]" />
        <div className="flex lg:min-h-[694px] lg:items-center">
          <div className="mx-auto w-full px-5 pt-[30px] sm:w-[91.66%] sm:px-0">
            <h2 className={`${TITLE} uppercase`}>{title}</h2>
            <RichText html={html} className={BODY} />
            {highlights.length ? (
              <div aria-label={highlightsLabel} role="list" className="mt-6 grid grid-cols-1 gap-x-8 text-base leading-[1.6] text-[#777] sm:grid-cols-2 sm:text-[1.1rem]">
                {cols.map((col, i) => (
                  <div key={i}>
                    {col.map((h) => (
                      <p key={h} role="listitem">
                        • {h}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
            {contact}
          </div>
        </div>
      </div>
    );
  }

  // New construction (and any service added later): wide photo on the left, text on the right.
  return (
    <div className="mx-auto grid w-full max-w-[1700px] grid-cols-1 items-center pb-16 pt-[55px] lg:grid-cols-2">
      <Photo image={first} className="aspect-[100/41]" sizes="(min-width: 1024px) 50vw, 100vw" />
      <div className="flex min-h-[400px] items-center lg:min-h-[683px]">
        <div className="mx-auto w-full px-5 pt-[30px] sm:w-[91.66%] sm:px-0 sm:pl-4 lg:w-[83.33%]">
          <h2 className={`${TITLE} ${slug === "new-construction" ? "uppercase" : ""}`}>{title}</h2>
          <RichText html={html} className={BODY} />
          {contact}
        </div>
      </div>
    </div>
  );
}
