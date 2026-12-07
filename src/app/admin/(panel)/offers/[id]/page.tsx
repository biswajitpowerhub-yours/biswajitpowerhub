import { notFound } from "next/navigation";
import { OfferForm } from "@/components/admin/offer-form";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import { getAdminOffer, listScooterOptions, listVariantOptions } from "@/features/admin/queries";

export const metadata = { title: "Edit offer" };

export default async function EditOfferPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [offer, scooters, variants] = await Promise.all([
    getAdminOffer(id),
    listScooterOptions(),
    listVariantOptions(),
  ]);
  if (!offer) notFound();

  return (
    <section>
      <AdminHeader title={offer.name} />
      <SavedNotice saved={query.saved === "1"} />
      <OfferForm id={offer.id} initial={offer} scooters={scooters} variants={variants} />
    </section>
  );
}
