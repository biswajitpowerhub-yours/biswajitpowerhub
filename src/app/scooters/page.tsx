import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { PageShell } from "@/components/public/page-shell";
import { ModelGrid } from "@/components/public/scooter-card";
import { CatalogueSkeleton } from "@/components/public/catalogue-skeleton";
import { SiteFrame } from "@/components/public/site-frame";
import {
  filterCatalogue,
  readCatalogueQuery,
  toCatalogueModel,
} from "@/features/catalogue/filter";
import { getPublicSite, type PublicSite } from "@/features/catalogue/public";
import { selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata = {
  title: "Models",
  description: "Browse electric Scooty models, battery options and prices.",
};

export default async function ScootersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <Suspense fallback={<CatalogueSkeleton />}>
        <Catalogue site={site} searchParams={searchParams} />
      </Suspense>
    </SiteFrame>
  );
}

async function Catalogue({
  site,
  searchParams,
}: {
  site: PublicSite;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = readCatalogueQuery(params);
  const models = site.scooters.map(toCatalogueModel);
  const chemistries = [...new Set(models.flatMap((model) => model.chemistries))].sort((a, b) =>
    a.localeCompare(b),
  );
  const visible = filterCatalogue(models, query);
  const filtered = Boolean(query.q || query.chemistry || query.sort !== "featured");

  return (
    <PageShell title="Models" lede="Browse electric scooty models, battery options and prices." wide>
      {models.length > 0 ? (
        <Form action="/scooters" className="grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            name="q"
            defaultValue={query.q}
            aria-label="Search models"
            placeholder="Search models"
            className="min-w-0"
          />
          <select name="chemistry" defaultValue={query.chemistry} aria-label="Battery type" className={`${selectClass} min-w-0`}>
            <option value="">All battery types</option>
            {chemistries.map((chemistry) => (
              <option key={chemistry} value={chemistry}>
                {chemistry}
              </option>
            ))}
          </select>
          <select name="sort" defaultValue={query.sort} aria-label="Sort" className={`${selectClass} min-w-0`}>
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
          <Button type="submit" className="w-full">
            Apply
          </Button>
        </Form>
      ) : null}
      {filtered ? (
        <Link className="mt-3 inline-flex h-11 items-center text-sm" href="/scooters">
          Clear filters
        </Link>
      ) : null}
      <div className="mt-6">
        {visible.length > 0 ? (
          <ModelGrid models={visible} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-10 text-center text-sm text-muted-foreground">
            {models.length === 0 ? "Models will be listed here." : "No models match your search."}
          </div>
        )}
      </div>
    </PageShell>
  );
}
