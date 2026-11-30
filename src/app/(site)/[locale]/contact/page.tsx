import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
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

  const details = [
    address && { Icon: MapPin, label: t.address, value: address, href: s.googleMapsUrl || undefined },
    s.phone && { Icon: Phone, label: t.phone, value: s.phone, href: telHref(s.phone) },
    s.email && { Icon: Mail, label: t.email, value: s.email, href: `mailto:${s.email}` },
    s.openingHours && { Icon: Clock, label: t.hours, value: s.openingHours },
    s.whatsappUrl && { Icon: MessageCircle, label: t.whatsapp, value: s.phone || t.messageUs, href: s.whatsappUrl },
  ].filter(Boolean) as { Icon: typeof MapPin; label: string; value: string; href?: string }[];

  return (
    <>
      <JsonLd data={jsonLd} />
      <SimpleBanner
        image={banner}
        locale={locale}
        title={t.title}
        eyebrow={t.eyebrow}
        intro={t.intro}
        crumbs={crumbs}
      />

      <section className="bg-white py-16">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="display-3 mb-8 text-neutral-900">{t.info}</h2>
            <ul className="mb-10 space-y-6">
              {details.map(({ Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4">
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/10">
                    <Icon className="h-5 w-5 text-gold-ink" />
                  </span>
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wide text-neutral-500">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className="font-medium leading-relaxed text-neutral-800 transition-colors hover:text-gold-ink"
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium leading-relaxed text-neutral-800">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {s.googleMapsEmbedUrl ? (
              <div className="h-72 overflow-hidden rounded-lg shadow-md">
                <iframe
                  src={s.googleMapsEmbedUrl}
                  title={fill(t.map, { company: s.companyName, address })}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-full w-full border-0"
                />
              </div>
            ) : null}
          </div>

          <div>
            <h2 className="display-3 mb-8 text-neutral-900">{t.send}</h2>
            <div className="rounded-lg border border-neutral-100 bg-bone p-6 md:p-8">
              <ContactForm locale={locale} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
