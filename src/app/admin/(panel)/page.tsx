import Link from "next/link";
import { getDashboard } from "@/features/admin/queries";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const stats = await getDashboard();
  const rows = [
    ["Models", `${stats.scooterPublished} published · ${stats.scooterTotal} total`, "/admin/scooters"],
    ["Batteries", `${stats.batteryActive} active · ${stats.batteryTotal} total`, "/admin/batteries"],
    ["Variants", `${stats.variantActive} active · ${stats.variantTotal} total`, "/admin/variants"],
    ["Offers", `${stats.offerActive} active · ${stats.offerTotal} total`, "/admin/offers"],
    ["Advertisements", `${stats.adVisible} visible · ${stats.adTotal} total`, "/admin/advertisements"],
  ] as const;

  return (
    <section>
      <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Counts update as soon as you save. Scheduled offers expire automatically.
      </p>
      <ul className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
        {rows.map(([label, value, href]) => (
          <li key={label}>
            <Link href={href} className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 text-sm">
              <span className="font-medium">{label}</span>
              <span className="text-muted-foreground">{value}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
