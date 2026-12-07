export function CatalogueSkeleton() {
  return (
    <div role="status" aria-label="Loading scooter models" className="animate-pulse">
      <span className="sr-only">Loading scooter models…</span>
      <div className="h-28 rounded-2xl border border-border bg-secondary/50" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-border bg-white">
            <div className="aspect-[4/3] bg-secondary/60" />
            <div className="grid gap-3 p-4">
              <div className="h-4 w-2/3 rounded bg-secondary" />
              <div className="h-3 w-1/2 rounded bg-secondary/80" />
              <div className="h-5 w-1/3 rounded bg-secondary" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div role="status" aria-label="Loading scooter details" className="mx-auto grid max-w-7xl animate-pulse gap-8 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:py-10">
      <span className="sr-only">Loading scooter details…</span>
      <div className="aspect-[4/3] rounded-2xl border border-border bg-secondary/60" />
      <div className="grid content-start gap-5">
        <div className="h-9 w-2/3 rounded bg-secondary" />
        <div className="h-5 w-1/3 rounded bg-secondary" />
        <div className="h-24 rounded-xl border border-border bg-white" />
        <div className="h-36 rounded-xl border border-border bg-white" />
      </div>
    </div>
  );
}
