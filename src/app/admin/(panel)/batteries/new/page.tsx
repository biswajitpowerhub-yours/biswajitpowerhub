import { BatteryForm } from "@/components/admin/battery-form";
import { AdminHeader } from "@/components/admin/ui";
import { listAdminBatteries } from "@/features/admin/queries";

export const metadata = { title: "New battery" };

export default async function NewBatteryPage() {
  const batteries = await listAdminBatteries();
  const chemistries = [...new Set(batteries.map((battery) => battery.chemistry))];
  return (
    <section>
      <AdminHeader title="New battery" />
      <BatteryForm chemistries={chemistries} />
    </section>
  );
}
