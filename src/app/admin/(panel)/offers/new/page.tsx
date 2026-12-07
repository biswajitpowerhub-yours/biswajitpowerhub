import { OfferForm } from "@/components/admin/offer-form";
import { AdminHeader } from "@/components/admin/ui";
import { listScooterOptions, listVariantOptions } from "@/features/admin/queries";

export const metadata = { title: "New offer" };

export default async function NewOfferPage() {
  const [scooters, variants] = await Promise.all([listScooterOptions(), listVariantOptions()]);
  return (
    <section>
      <AdminHeader title="New offer" />
      <OfferForm scooters={scooters} variants={variants} />
    </section>
  );
}
