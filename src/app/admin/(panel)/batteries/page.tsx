import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminHeader, AdminList, AdminListItem, EmptyState } from "@/components/admin/ui";
import { listAdminBatteries } from "@/features/admin/queries";
import { archiveBattery } from "@/features/batteries/actions";

export const metadata = { title: "Batteries" };

export default async function BatteriesPage() {
  const batteries = await listAdminBatteries();
  return (
    <section>
      <AdminHeader
        title="Batteries"
        description="Battery types are free text, so new chemistries do not need a code change."
        href="/admin/batteries/new"
        action="Add battery"
      />
      {batteries.length === 0 ? (
        <EmptyState>No batteries yet.</EmptyState>
      ) : (
        <AdminList>
          {batteries.map((battery) => (
            <AdminListItem key={battery.id}>
              <div>
                <p className="font-medium">
                  {battery.brand} {battery.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {battery.chemistry} · {battery.voltage}V · {battery.capacityAh}Ah · {battery.status === "active" ? "Active" : "Archived"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/batteries/${battery.id}`} className="inline-flex h-11 items-center text-sm font-medium">
                  Edit
                </Link>
                {battery.status === "active" ? (
                  <ConfirmButton
                    label="Archive"
                    title="Archive this battery?"
                    description="Variants that use it will stay in the admin panel and disappear from the website."
                    confirmLabel="Archive"
                    action={archiveBattery.bind(null, battery.id)}
                  />
                ) : null}
              </div>
            </AdminListItem>
          ))}
        </AdminList>
      )}
    </section>
  );
}
