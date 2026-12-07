import Link from "next/link";
import { ArrowRight, BatteryCharging, Boxes, Megaphone, Plus, Store, Tag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDashboard } from "@/features/admin/queries";

export const metadata = { title: "Overview" };

export default async function DashboardPage() {
  const stats = await getDashboard();
  const rows = [
    { label: "Scooter models", count: stats.scooterTotal, detail: `${stats.scooterPublished} published`, href: "/admin/scooters", icon: Store },
    { label: "Batteries", count: stats.batteryTotal, detail: `${stats.batteryActive} active`, href: "/admin/batteries", icon: BatteryCharging },
    { label: "Variants & pricing", count: stats.variantTotal, detail: `${stats.variantActive} active`, href: "/admin/variants", icon: Boxes },
    { label: "Offers", count: stats.offerTotal, detail: `${stats.offerActive} active`, href: "/admin/offers", icon: Tag },
    { label: "Advertisements", count: stats.adTotal, detail: `${stats.adVisible} visible`, href: "/admin/advertisements", icon: Megaphone },
  ] as const;
  const actions = [
    { label: "Add scooter model", href: "/admin/scooters/new" },
    { label: "Add battery", href: "/admin/batteries/new" },
    { label: "Create offer", href: "/admin/offers/new" },
  ];

  return (
    <section>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Showroom management</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage your catalogue, pricing, and homepage content.</p>
        </div>
        <Link href="/admin/scooters/new" className={buttonVariants()}><Plus aria-hidden /> Add scooter model</Link>
      </div>

      <section aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading" className="mb-3 text-base font-semibold">Catalogue and content</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ label, count, detail, href, icon: Icon }) => (
            <Link key={label} href={href} className="group rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.02]">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"><Icon className="size-5" aria-hidden /></span>
                <ArrowRight className="mt-1 size-4 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
              </div>
              <p className="mt-4 text-sm font-medium">{label}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight">{count}</span>
                <span className="text-xs text-muted-foreground">{detail}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-border bg-white p-4 sm:p-5" aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="font-semibold">Quick actions</h2>
        <p className="mt-1 text-sm text-muted-foreground">Jump straight into common tasks.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((action) => (
            <Link key={action.href} href={action.href} className={buttonVariants({ variant: "outline" })}>
              <Plus aria-hidden /> {action.label}
            </Link>
          ))}
          <Link href="/admin/settings" className={buttonVariants({ variant: "ghost" })}>Edit showroom details</Link>
        </div>
      </section>
      <p className="mt-5 text-xs text-muted-foreground">Counts update when changes are saved. Scheduled offers expire automatically.</p>
    </section>
  );
}
