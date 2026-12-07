import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { Gallery } from "@/components/public/gallery";
import { ProductSkeleton } from "@/components/public/catalogue-skeleton";
import { WarrantySection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { VariantPicker } from "@/components/public/variant-picker";
import { getPublicSite, type PublicSite } from "@/features/catalogue/public";
import { getSiteUrl, jsonLd } from "@/lib/format";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicSite();
  const scooter = site.scooters.find((item) => item.slug === slug);
  if (!scooter) return { title: "Model" };
  const description =
    scooter.description.trim().slice(0, 160) ||
    `${scooter.name} at ${site.showroom.name}.`;
  return {
    title: scooter.name,
    description,
    openGraph: {
      title: scooter.name,
      description,
      images: scooter.images[0] ? [scooter.images[0].url] : undefined,
    },
  };
}

export default async function ScooterPage({ params }: { params: Promise<Params> }) {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <Suspense fallback={<ProductSkeleton />}>
        <Scooter site={site} params={params} />
      </Suspense>
    </SiteFrame>
  );
}

async function Scooter({
  site,
  params,
}: {
  site: PublicSite;
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const scooter = site.scooters.find((item) => item.slug === slug);
  if (!scooter) notFound();

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: scooter.name,
    description: scooter.description,
    image: scooter.images.map((image) => image.url),
    brand: site.showroom.name,
    offers: scooter.variants.map((variant) => ({
      "@type": "Offer",
      priceCurrency: "INR",
      price: variant.price.discounted,
      availability:
        variant.availability === "out_of_stock"
          ? "https://schema.org/OutOfStock"
          : variant.availability === "limited"
            ? "https://schema.org/LimitedAvailability"
            : variant.availability === "on_order"
              ? "https://schema.org/PreOrder"
              : "https://schema.org/InStock",
      url: `${getSiteUrl()}/scooters/${scooter.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productLd) }} />
      <article className="mx-auto max-w-7xl px-4 py-6 pb-36 sm:px-6 md:py-10 md:pb-10">
        <Link href="/scooters" className="text-sm font-medium text-primary">
          All models
        </Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <Gallery images={scooter.images} name={scooter.name} />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{scooter.name}</h1>
            {scooter.colours.length > 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Colours: {scooter.colours.join(", ")}
              </p>
            ) : null}
            <VariantPicker variants={scooter.variants} showroom={site.showroom} />
          </div>
        </div>
        {scooter.description ? (
          <p className="mt-10 max-w-3xl whitespace-pre-line text-sm leading-6">{scooter.description}</p>
        ) : null}
        {scooter.specifications.length > 0 ? (
          <section className="mt-8 max-w-3xl">
            <h2 className="text-lg font-semibold">Specifications</h2>
            <dl className="mt-3 divide-y divide-border border-y border-border text-sm">
              {scooter.specifications.map((spec) => (
                <div key={spec.label} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 py-3">
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd className="min-w-0">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
        <WarrantySection showroom={site.showroom} />
      </article>
    </>
  );
}
