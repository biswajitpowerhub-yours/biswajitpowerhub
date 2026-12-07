import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminHeader, AdminList, AdminListItem, EmptyState } from "@/components/admin/ui";
import { listAdminScooters } from "@/features/admin/queries";
import { archiveScooter } from "@/features/scooters/actions";
import { STATUS_LABELS } from "@/lib/format";

export const metadata = { title: "Scooters" };

export default async function ScootersAdminPage() {
  const scooters = await listAdminScooters();
  return (
    <section>
      <AdminHeader
        title="Scooters"
        description="Publish models, set their order, and add photographs."
        href="/admin/scooters/new"
        action="Add model"
      />
      {scooters.length === 0 ? (
        <EmptyState>No models yet.</EmptyState>
      ) : (
        <AdminList>
          {scooters.map((scooter) => (
            <AdminListItem key={scooter.id}>
              <div>
                <p className="font-medium">{scooter.name}</p>
                <p className="text-sm text-muted-foreground">
                  {STATUS_LABELS[scooter.status as "draft" | "published" | "archived"] ?? scooter.status}
                  {" · "}Order {scooter.display_order}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/scooters/${scooter.id}`} className="inline-flex h-11 items-center text-sm font-medium">
                  Edit
                </Link>
                {scooter.status !== "archived" ? (
                  <ConfirmButton
                    label="Archive"
                    title="Archive this model?"
                    description="It will be hidden from the website. You can publish it again later."
                    confirmLabel="Archive"
                    action={archiveScooter.bind(null, scooter.id)}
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
