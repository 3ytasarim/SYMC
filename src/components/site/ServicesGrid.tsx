import Link from "next/link";
import type { SiteImage as SiteImageData } from "@/lib/data/media";
import { SiteImage } from "./SiteImage";

export type ServiceBox = { href: string; title: string; text: string; image: SiteImageData | null };

/**
 * Services block of the original symc.com.tr homepage: gold "SERVICES" title
 * with a short gold rule, then white boxes in three columns, each a 5:4 photo
 * over a centred bold title and the service text (Lato, 1.1rem).
 */
export function ServicesGrid({ id, heading, boxes }: { id: string; heading: string; boxes: ServiceBox[] }) {
  return (
    <>
      <div className="mb-10 text-center">
        <h2 id={id} className="text-[2rem] font-normal uppercase leading-[1.4] text-gold">
          {heading}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-2 block h-0.5 w-[68px] bg-gold" />
      </div>
      <ul className="flex flex-wrap justify-center gap-y-8">
        {boxes.map((box) => (
          <li key={box.href + box.title} className="w-full px-0 sm:px-3 md:w-1/2 lg:w-1/3 lg:px-[27px]">
            <Link href={box.href} className="group block h-full bg-white">
              <div className="relative aspect-[5/4] overflow-hidden bg-neutral-200">
                {box.image ? (
                  <SiteImage
                    image={box.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
                  />
                ) : null}
              </div>
              {/* "Box push" of the original theme: the white text box rises into the bottom of the photo. */}
              <div className="relative z-10 mx-[7.5%] -mt-[15%] bg-white px-[5%] pb-7 pt-5 text-center">
                <h3 className="text-[1.25rem] font-bold leading-snug text-[#555] transition-colors group-hover:text-gold-ink">{box.title}</h3>
                <p className="mt-6 text-[1.1rem] leading-[1.6] text-[#777]">{box.text}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
