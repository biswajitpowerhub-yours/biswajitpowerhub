import type { Metadata } from "next";
import { ContactActions } from "@/components/public/contact-actions";
import { PageShell } from "@/components/public/page-shell";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";
import { getSiteUrl, jsonLd, telHref } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getPublicSite();
  return {
    title: "Contact",
    description: `Visit ${site.showroom.name}. Address, phone numbers and opening hours.`,
  };
}

export default async function ContactPage() {
  const site = await getPublicSite();
  const { showroom } = site;
  const hasDetails = Boolean(
    showroom.address ||
      showroom.phones.length ||
      showroom.whatsapp ||
      showroom.openingHours.length ||
      showroom.mapsUrl,
  );

  const { profile } = showroom;
  const businessLd = {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    name: showroom.name,
    url: profile.website ?? `${getSiteUrl()}/contact`,
    telephone: showroom.phones[0]?.number,
    image: showroom.logoUrl ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: profile.area || undefined,
      addressLocality: profile.town || undefined,
      addressRegion: profile.state || undefined,
      postalCode: profile.pinCode || undefined,
      addressCountry: profile.country === "India" ? "IN" : profile.country || undefined,
    },
  };

  return (
    <SiteFrame showroom={showroom}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(businessLd) }} />
      <PageShell title="Contact" lede="Visit the showroom, call, or send a WhatsApp message." wide>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-white p-6">
            {!hasDetails ? (
              <p className="text-sm text-muted-foreground">Showroom contact details have not been added yet.</p>
            ) : null}
            {showroom.address ? <p className="max-w-md text-base leading-7">{showroom.address}</p> : null}
            {profile.landmark && showroom.address && !showroom.address.includes(profile.landmark) ? (
              <p className="mt-1 text-sm text-muted-foreground">{profile.landmark}</p>
            ) : null}
            {showroom.phones.length > 0 ? (
              <ul className="mt-4 space-y-1">
                {showroom.phones.map((phone) => {
                  const href = telHref(phone.number);
                  return (
                    <li key={phone.number}>
                      {href ? (
                        <a className="flex min-h-11 items-center font-medium text-primary" href={href}>
                          {phone.label}: {phone.number}
                        </a>
                      ) : (
                        <span>
                          {phone.label}: {phone.number}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {showroom.openingHours.length > 0 ? (
              <p className="mt-4 text-sm">{showroom.openingHours.map((row) => `${row.label}, ${row.hours}`).join(" · ")}</p>
            ) : null}
            {profile.languages.length > 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Languages: {profile.languages.join(" · ")}</p>
            ) : null}
            <ContactActions showroom={showroom} className="mt-6" />
          </div>
          {showroom.mapsEmbedUrl ? (
            <div>
              <h2 className="text-sm font-medium">Map</h2>
              <iframe
                title={`${showroom.name} on Google Maps`}
                src={showroom.mapsEmbedUrl}
                className="mt-3 h-80 w-full rounded-2xl border border-border bg-white lg:h-full lg:min-h-80"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : null}
        </div>
      </PageShell>
    </SiteFrame>
  );
}
