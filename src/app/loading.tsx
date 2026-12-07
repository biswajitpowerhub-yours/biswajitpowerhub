import Image from "next/image";

export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Loading Biswajit Power Hub"
      className="flex min-h-[100svh] flex-col items-center justify-center bg-background px-6 text-center"
    >
      <div className="flex size-24 items-center justify-center rounded-3xl border border-border bg-white shadow-sm">
        <Image src="/brand/logo.png" alt="" width={78} height={64} priority className="h-12 w-auto object-contain" />
      </div>
      <p className="mt-6 text-base font-semibold tracking-wide text-foreground">BISWAJIT POWER HUB</p>
      <p className="mt-1 text-sm text-muted-foreground">Powering every ride</p>
      <div className="mt-8 flex items-center gap-2" aria-hidden="true">
        <span className="size-2 animate-pulse rounded-full bg-primary [animation-delay:-200ms]" />
        <span className="size-2 animate-pulse rounded-full bg-primary [animation-delay:-100ms]" />
        <span className="size-2 animate-pulse rounded-full bg-primary" />
      </div>
    </main>
  );
}
