import Link from "next/link";
import { AdBanner } from "@/components/public/ad-banner";
import { ContactActions } from "@/components/public/contact-actions";
import { ModelGrid } from "@/components/public/scooter-card";
import { HighlightsSection, ShowroomHero } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { toCatalogueModel } from "@/features/catalogue/filter";
import { getPublicSite } from "@/features/catalogue/public";

export default async function HomePage() {
  const site = await getPublicSite();
  const models = site.scooters.map(toCatalogueModel);
  const showAds = site.advertisements.length > 0;

  return (
    <SiteFrame showroom={site.showroom}>
      <ShowroomHero showroom={site.showroom} />
      {showAds ? (
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-8 sm:px-6">
          {site.advertisements.map((ad, index) => (
            <AdBanner key={ad.id} ad={ad} priority={index === 0} />
          ))}
        </div>
      ) : null}
      <HighlightsSection showroom={site.showroom} />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Models</h2>
          {models.length > 0 ? (
            <Link href="/scooters" className="text-sm font-medium text-primary">
              All models
            </Link>
          ) : null}
        </div>
        <div className="mt-6">
          {models.length > 0 ? (
            <ModelGrid models={models} priorityFirst={!showAds} />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-10 text-center">
              <p className="text-base font-medium">Models will be listed here</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Call or message the showroom and we will help you choose a scooty.
              </p>
              <ContactActions showroom={site.showroom} className="mt-6 sm:justify-center" />
            </div>
          )}
        </div>
      </section>
    </SiteFrame>
  );
}
