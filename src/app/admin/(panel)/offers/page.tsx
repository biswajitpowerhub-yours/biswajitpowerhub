import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminHeader, AdminList, AdminListItem, EmptyState } from "@/components/admin/ui";
import { listAdminOffers } from "@/features/admin/queries";
import { deleteOffer } from "@/features/offers/actions";
import { formatInr, formatSchedule } from "@/lib/format";
import { isOfferActive } from "@/lib/pricing";

export const metadata = { title: "Offers" };

export default async function OffersPage() {
  const offers = await listAdminOffers();
  return (
    <section>
      <AdminHeader
        title="Offers"
        description="Overlapping offers do not stack. The largest single discount is shown."
        href="/admin/offers/new"
        action="Add offer"
      />
      {offers.length === 0 ? (
        <EmptyState>No offers yet.</EmptyState>
      ) : (
        <AdminList>
          {offers.map((offer) => (
            <AdminListItem key={offer.id}>
              <div>
                <p className="font-medium">{offer.name}</p>
                <p className="text-sm text-muted-foreground">
                  {offer.discountType === "percentage"
                    ? `${offer.discountValue}%`
                    : formatInr(offer.discountValue)}
                  {" · "}
                  {offer.scope === "global" ? "All models" : offer.scope === "models" ? "Selected models" : "Selected variants"}
                  {" · "}
                  {formatSchedule(offer.startsAt, offer.endsAt)}
                  {" · "}
                  {offer.isEnabled && isOfferActive(offer, new Date()) ? "Active" : "Inactive"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/offers/${offer.id}`} className="inline-flex h-11 items-center text-sm font-medium">
                  Edit
                </Link>
                <ConfirmButton
                  label="Delete"
                  title="Delete this offer?"
                  description="Selling prices stay as they are. Only the discount is removed."
                  confirmLabel="Delete"
                  destructive
                  action={deleteOffer.bind(null, offer.id)}
                />
              </div>
            </AdminListItem>
          ))}
        </AdminList>
      )}
    </section>
  );
}
