import { ScooterForm } from "@/components/admin/scooter-form";
import { AdminHeader } from "@/components/admin/ui";

export const metadata = { title: "New model" };

export default function NewScooterPage() {
  return (
    <section>
      <AdminHeader title="New model" description="Save the model first, then add photographs." />
      <ScooterForm />
    </section>
  );
}
