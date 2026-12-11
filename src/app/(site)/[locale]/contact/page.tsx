import type { Metadata } from "next";
import Image from "next/image";
import { JsonLd } from "@/components/site/JsonLd";
import { SimpleBanner } from "@/components/site/SimpleBanner";
import { getImageByKey } from "@/lib/data/media-lookup";
import { CONTACT_BANNER_KEY } from "@/lib/data/page-images";
import { formatAddress, getSiteSettings, telHref } from "@/lib/data/settings";
import { pageGraph } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionary";
import { localeFrom } from "@/lib/i18n/params";
import { routes, routesFor } from "@/lib/seo/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

function describe(s: Awaited<ReturnType<typeof getSiteSettings>>, locale: Locale): string {
  const t = getDictionary(locale).contact;
  const reach = [s.phone && fill(t.phoneWord, { phone: s.phone }), s.email].filter(Boolean).join(", ");
  const where = [s.addressLocality, s.addressRegion].filter(Boolean).join(", ");
  return fill(t.metaDescription, {
    company: s.companyName,
    where: where ? fill(t.inWhere, { where }) : "",
    reach: reach ? fill(t.reach, { reach }) : "",
    hours: s.openingHours,
  }).trim();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await localeFrom(params);
  const title = getDictionary(locale).contact.metaTitle;
  return buildMetadata({ title, description: describe(await getSiteSettings(locale), locale), path: routes.contact, locale });
}

export default async function ContactPage({ params }: Props) {
  const locale = await localeFrom(params);
  const dict = getDictionary(locale);
  const t = dict.contact;
  const r = routesFor(locale);
  const [s, banner] = await Promise.all([getSiteSettings(locale), getImageByKey(CONTACT_BANNER_KEY, locale)]);
  const address = formatAddress(s);
  const DESCRIPTION = describe(s, locale);
  const crumbs = [
    { name: dict.nav.home, path: r.home },
    { name: t.title, path: r.contact },
  ];
  const jsonLd = await pageGraph(s, {
    path: r.contact,
    type: "ContactPage",
    name: `${t.title} — ${s.companyName}`,
    description: DESCRIPTION,
    crumbs,
    aboutOrganization: true,
    dateModified: s.updatedAt,
    locale,
  });

  // The four boxes of the original symc.com.tr Contact page, with its own icons.
  const boxes: { icon: string; label: string; lines: string[]; href?: string; extra?: string }[] = [
    { icon: "map-pin-2-fill-2", label: t.adress, lines: [t.addressText], href: s.googleMapsUrl || undefined },
    { icon: "time-fill", label: t.hoursLabel, lines: [t.hoursText], extra: t.service },
    ...(s.email ? [{ icon: "mail-open-fill", label: t.email, lines: [s.email], href: `mailto:${s.email}` }] : []),
    ...(s.phone ? [{ icon: "phone-fill", label: t.phone, lines: [s.phone], href: telHref(s.phone) }] : []),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <SimpleBanner image={banner} locale={locale} title={t.title} centered heightClass="h-[557px] lg:h-[773px]" position="object-[55%_100%]" />

      {/* As on the original page: one white card over the bottom of the photo, contact boxes left, map right. */}
      <section className="bg-white px-[15px] pb-[30px] pt-[30px] lg:pt-0">
        <div className="relative z-10 mx-auto max-w-[1340px] bg-white px-5 pb-[30px] pt-[50px] lg:-mt-[107px]">
          <div className="mx-auto grid max-w-[1206px] grid-cols-1 lg:grid-cols-2">
            <div className="px-[15px]">
              <h2 className="mb-[43px] text-[1.92rem] font-bold leading-[1.3] text-gold">{t.us}</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2">
                {boxes.map(({ icon, label, lines, href, extra }) => (
                  <li key={icon} className="pb-[45px] pr-[15px]">
                    <Image src={`/brand/contact/${icon}.png`} alt="" width={54} height={54} className="h-[54px] w-[54px]" />
                    <h3 className="mb-[10px] mt-4 text-[1.25rem] font-bold uppercase leading-6 tracking-[1px] text-[#555]">{label}</h3>
                    {lines.map((line) =>
                      href ? (
                        <a
                          key={line}
                          href={href}
                          className="block text-base leading-[1.6] text-[#777] transition-colors hover:text-gold-ink"
                          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {line}
                        </a>
                      ) : (
                        <p key={line} className="text-base leading-[1.6] text-[#777]">{line}</p>
                      ),
                    )}
                    {extra ? <h3 className="mt-5 text-[1.25rem] font-bold uppercase leading-6 tracking-[1px] text-[#555]">{extra}</h3> : null}
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-[15px]">
              <h2 className="mb-[43px] text-[1.92rem] font-bold leading-[1.3] text-gold">{t.location}</h2>
              {s.googleMapsEmbedUrl ? (
                <iframe
                  src={s.googleMapsEmbedUrl}
                  title={fill(t.map, { company: s.companyName, address })}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[450px] w-full border-0"
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
