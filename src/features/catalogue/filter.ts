import type { PublicScooter } from "@/features/catalogue/public";
import type { PriceQuote } from "@/lib/pricing";

export type CatalogueModel = {
  id: string;
  name: string;
  slug: string;
  colours: string[];
  image: { url: string; alt: string } | null;
  batteryNames: string[];
  chemistries: string[];
  startingPrice: PriceQuote | null;
  displayOrder: number;
};

export type CatalogueSort = "featured" | "price_asc" | "price_desc" | "name";

export type CatalogueQuery = {
  q: string;
  chemistry: string;
  sort: CatalogueSort;
};

export function toCatalogueModel(scooter: PublicScooter): CatalogueModel {
  const starting = scooter.variants.reduce<PriceQuote | null>((best, variant) => {
    if (!best || variant.price.discounted < best.discounted) return variant.price;
    return best;
  }, null);

  return {
    id: scooter.id,
    name: scooter.name,
    slug: scooter.slug,
    colours: scooter.colours,
    image: scooter.images[0] ?? null,
    batteryNames: scooter.variants.map(
      (variant) => `${variant.battery.brand} ${variant.battery.name}`,
    ),
    chemistries: [...new Set(scooter.variants.map((variant) => variant.battery.chemistry))],
    startingPrice: starting,
    displayOrder: scooter.displayOrder,
  };
}

export function readCatalogueQuery(
  params: Record<string, string | string[] | undefined>,
): CatalogueQuery {
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  const sort = first(params.sort);
  return {
    q: first(params.q).slice(0, 80),
    chemistry: first(params.chemistry).slice(0, 80),
    sort:
      sort === "price_asc" || sort === "price_desc" || sort === "name"
        ? sort
        : "featured",
  };
}

export function filterCatalogue(models: CatalogueModel[], query: CatalogueQuery) {
  const text = query.q.toLowerCase();
  const chemistry = query.chemistry.toLowerCase();
  const filtered = models.filter((model) => {
    const matchesText = !text || model.name.toLowerCase().includes(text);
    const matchesChemistry =
      !chemistry ||
      model.chemistries.some((item) => item.toLowerCase() === chemistry);
    return matchesText && matchesChemistry;
  });

  return filtered.sort((a, b) => {
    if (query.sort === "name") return a.name.localeCompare(b.name);
    if (query.sort === "price_asc" || query.sort === "price_desc") {
      const left = a.startingPrice?.discounted ?? Number.POSITIVE_INFINITY;
      const right = b.startingPrice?.discounted ?? Number.POSITIVE_INFINITY;
      const difference = query.sort === "price_asc" ? left - right : right - left;
      if (difference !== 0) return difference;
    }
    return a.displayOrder - b.displayOrder || a.name.localeCompare(b.name);
  });
}

export function batterySummary(names: string[]) {
  if (names.length === 0) return "Battery options coming soon";
  if (names.length <= 2) return names.join(" · ");
  return `${names.length} battery options`;
}
