import type { MetadataRoute } from "next";
import { getPublicSite } from "@/features/catalogue/public";
import { getSiteUrl } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  let scooters: { slug: string }[] = [];
  try {
    scooters = (await getPublicSite()).scooters;
  } catch {
    scooters = [];
  }

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/scooters`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/services`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/warranty`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/support`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/finance`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...scooters.map((scooter) => ({
      url: `${base}/scooters/${scooter.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
