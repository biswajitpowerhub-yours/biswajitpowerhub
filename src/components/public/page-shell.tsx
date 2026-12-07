import { cn } from "@/lib/utils";

export function PageShell({
  eyebrow,
  title,
  lede,
  wide = false,
  children,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <section className="bg-[color-mix(in_oklch,var(--primary),black_34%)] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
          {eyebrow ? <p className="text-sm font-medium text-white/70">{eyebrow}</p> : null}
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {title}
          </h1>
          {lede ? <p className="mt-3 max-w-2xl text-base leading-7 text-white/80">{lede}</p> : null}
        </div>
      </section>
      <div className={cn("mx-auto px-4 py-8 sm:px-6 md:py-12", wide ? "max-w-7xl" : "max-w-3xl")}>
        {children}
      </div>
    </>
  );
}
