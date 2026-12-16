import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/site/JsonLd";
import { SimpleBanner } from "@/components/site/SimpleBanner";
import { SiteImage } from "@/components/site/SiteImage";
import { getImageByKey } from "@/lib/data/media-lookup";
import { PAGE_BANNER_KEY } from "@/lib/data/page-images";
import { getSiteSettings } from "@/lib/data/settings";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { resolveLogo } from "@/lib/seo/images";
import { pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

// Social-share image only.
const SHARE_IMAGE_KEY = "projects/my-duke-town-36-5m/my-duke-town-36-5m-hull-paint-refit-shed.jpg";
// Original WordPress "About" page modification date.
const ABOUT_UPDATED = new Date("2022-08-18T22:16:53+03:00");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = getDictionary(locale).about;
  return buildMetadata({ title: t.metaTitle, description: t.metaDescription, path: routes.about, locale, image: await getImageByKey(SHARE_IMAGE_KEY, locale) });
}

/**
 * Laid out as the original symc.com.tr About page: title photo, then one dark
 * grey section with the two company paragraphs, and below them the harbour
 * photo flush with the left edge next to the motto, a thin rule, the three
 * service points and a full-width outlined Contact button. No animation.
 */
export default async function AboutPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.about;
  const r = routesFor(locale);
  const [s, banner] = await Promise.all([getSiteSettings(locale), getImageByKey(PAGE_BANNER_KEY, locale)]);
  const logo = await resolveLogo(s);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.breadcrumb, path: r.about },
  ];
  const jsonLd = await pageGraph(s, {
    path: r.about,
    type: "AboutPage",
    name: t.title,
    description: t.metaDescription,
    crumbs,
    primaryImage: logo,
    aboutOrganization: true,
    dateModified: ABOUT_UPDATED,
    locale,
  });
  const photo = s.homeHeroImage;

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Band a little lower than the photo and aligned to its bottom: the photo sits higher (empty sky trimmed, the sea under the hull in view). */}
      <SimpleBanner locale={locale} title={t.title} image={banner} heightVw={42} position="object-[center_50%]" />

      <section id="about" className="bg-[#5b5b5b] text-white">
        <div className="mx-auto w-full max-w-[1668px] px-5 pb-12 pt-14 lg:w-[88%] lg:px-[15px] lg:pb-[34px]">
          <div className="space-y-5 text-base leading-[1.6] text-[#f1f1f1] sm:space-y-[29px] sm:text-[1.4rem]">
            <p>{t.intro}</p>
            <p>{t.expertise}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <div className="relative h-[300px] bg-black sm:h-[490px] lg:mt-[76px]">
            {photo ? (
              <SiteImage image={photo} sizes="(min-width: 1024px) 42vw, (min-width: 768px) 34vw, 100vw" fill className="object-cover object-[56%_90%]" />
            ) : null}
          </div>

          <div className="px-5 pb-12 pt-10 sm:px-[45px] md:pt-[25px] lg:pr-[8%]">
            <h2 className="text-2xl font-bold leading-snug">
              {t.heroTitle} {t.heroTitle2}
            </h2>
            <hr className="my-5 h-0.5 border-0 bg-[rgb(224,220,178)]" />
            <ul>
              {t.points.map((p) => (
                <li key={p.title} className="mb-[30px]">
                  <h3 className="text-[1.25rem] font-bold leading-snug sm:text-[1.625rem]">{p.title}</h3>
                  <p className="mt-3 text-base leading-[1.6] sm:text-[1.3rem]">{p.text}</p>
                </li>
              ))}
            </ul>
            <Link
              href={r.contact}
              className="flex min-h-12 w-full items-center justify-center rounded-[10px] border-2 border-white px-4 text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#5b5b5b]"
            >
              {t.contact}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
