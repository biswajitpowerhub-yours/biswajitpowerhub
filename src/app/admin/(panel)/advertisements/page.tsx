import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminHeader, AdminList, AdminListItem, EmptyState } from "@/components/admin/ui";
import { listAdminAdvertisements } from "@/features/admin/queries";
import { deleteAdvertisement } from "@/features/advertisements/actions";
import { formatSchedule } from "@/lib/format";
import { isWithinSchedule } from "@/lib/pricing";

export const metadata = { title: "Advertisements" };

export default async function AdvertisementsPage() {
  const ads = await listAdminAdvertisements();
  const now = new Date();
  return (
    <section>
      <AdminHeader
        title="Advertisements"
        description="Banners appear on the homepage in display order."
        href="/admin/advertisements/new"
        action="Add advertisement"
      />
      {ads.length === 0 ? (
        <EmptyState>No advertisements yet.</EmptyState>
      ) : (
        <AdminList>
          {ads.map((ad) => (
            <AdminListItem key={ad.id}>
              <div>
                <p className="font-medium">{ad.title}</p>
                <p className="text-sm text-muted-foreground">
                  Order {ad.displayOrder}
                  {" · "}
                  {formatSchedule(ad.startsAt, ad.endsAt)}
                  {" · "}
                  {ad.isEnabled && isWithinSchedule(ad.startsAt, ad.endsAt, now) ? "Visible" : "Hidden"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/advertisements/${ad.id}`} className="inline-flex h-11 items-center text-sm font-medium">
                  Edit
                </Link>
                <ConfirmButton
                  label="Delete"
                  title="Delete this advertisement?"
                  description="The banner will be removed from the homepage."
                  confirmLabel="Delete"
                  destructive
                  action={deleteAdvertisement.bind(null, ad.id)}
                />
              </div>
            </AdminListItem>
          ))}
        </AdminList>
      )}
    </section>
  );
}
