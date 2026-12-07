export default function AdminLoading() {
  return (
    <div role="status" aria-live="polite" className="mx-auto w-full max-w-5xl animate-pulse px-4 py-6 sm:px-6 md:px-8 md:py-8">
      <span className="sr-only">Loading admin page…</span>
      <div className="h-3 w-36 rounded bg-secondary" />
      <div className="mt-3 h-8 w-56 max-w-full rounded bg-secondary" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-secondary" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-32 rounded-xl border border-border bg-white" />)}
      </div>
    </div>
  );
}
