import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/public/price";
import { batterySummary, type CatalogueModel } from "@/features/catalogue/filter";

export function ScooterCard({
  model,
  priority = false,
}: {
  model: CatalogueModel;
  priority?: boolean;
}) {
  return (
    <article className="h-full overflow-hidden rounded-2xl border border-border bg-white transition duration-200 ease-out hover:-translate-y-0.5 hover:border-primary hover:shadow-lg focus-within:border-primary focus-within:shadow-lg motion-reduce:transform-none">
      <Link href={`/scooters/${model.slug}`} className="group flex h-full flex-col">
        <span className="relative block aspect-[4/3] bg-muted">
          {model.image ? (
            <Image
              src={model.image.url}
              alt={model.image.alt}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-muted-foreground">
              Photograph coming soon
            </span>
          )}
        </span>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <h2 className="text-base font-semibold group-hover:text-primary">{model.name}</h2>
          <span className="text-sm text-muted-foreground">{batterySummary(model.batteryNames)}</span>
          {model.startingPrice ? (
            <Price quote={model.startingPrice} starting />
          ) : (
            <span className="text-sm text-muted-foreground">Price at showroom</span>
          )}
        </div>
      </Link>
    </article>
  );
}

export function ModelGrid({
  models,
  priorityFirst = false,
}: {
  models: CatalogueModel[];
  priorityFirst?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {models.map((model, index) => (
        <ScooterCard key={model.id} model={model} priority={priorityFirst && index === 0} />
      ))}
    </div>
  );
}
