import { notFound } from "next/navigation";
import { VariantForm } from "@/components/admin/variant-form";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import {
  getAdminVariant,
  listBatteryOptions,
  listScooterOptions,
  type AdminOption,
} from "@/features/admin/queries";

export const metadata = { title: "Edit variant" };

function withCurrent(options: AdminOption[], id: string, label: string) {
  if (options.some((option) => option.id === id)) return options;
  return [{ id, label }, ...options];
}

export default async function EditVariantPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [variant, scooters, batteries] = await Promise.all([
    getAdminVariant(id),
    listScooterOptions(),
    listBatteryOptions(),
  ]);
  if (!variant) notFound();

  return (
    <section>
      <AdminHeader title={`${variant.scooterName} · ${variant.batteryLabel}`} />
      <SavedNotice saved={query.saved === "1"} />
      <VariantForm
        id={variant.id}
        initial={variant}
        scooters={withCurrent(scooters, variant.scooterId, variant.scooterName)}
        batteries={withCurrent(batteries, variant.batteryId, variant.batteryLabel)}
      />
    </section>
  );
}
