import { VariantForm } from "@/components/admin/variant-form";
import { AdminHeader } from "@/components/admin/ui";
import { listBatteryOptions, listScooterOptions } from "@/features/admin/queries";

export const metadata = { title: "New variant" };

export default async function NewVariantPage() {
  const [scooters, batteries] = await Promise.all([listScooterOptions(), listBatteryOptions()]);
  return (
    <section>
      <AdminHeader title="New variant" description="The same battery can be linked to more than one model." />
      <VariantForm scooters={scooters} batteries={batteries} />
    </section>
  );
}
