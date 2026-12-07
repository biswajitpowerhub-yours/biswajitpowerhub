import { notFound } from "next/navigation";
import { BatteryForm } from "@/components/admin/battery-form";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import { getAdminBattery, listAdminBatteries } from "@/features/admin/queries";

export const metadata = { title: "Edit battery" };

export default async function EditBatteryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [battery, batteries] = await Promise.all([getAdminBattery(id), listAdminBatteries()]);
  if (!battery) notFound();
  const chemistries = [...new Set(batteries.map((item) => item.chemistry))];

  return (
    <section>
      <AdminHeader title={`${battery.brand} ${battery.name}`} />
      <SavedNotice saved={query.saved === "1"} />
      <BatteryForm id={battery.id} initial={battery} chemistries={chemistries} />
    </section>
  );
}
