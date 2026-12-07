import { AdvertisementForm } from "@/components/admin/advertisement-form";
import { AdminHeader } from "@/components/admin/ui";

export const metadata = { title: "New advertisement" };

export default function NewAdvertisementPage() {
  return (
    <section>
      <AdminHeader title="New advertisement" description="Upload a mobile image, a desktop image, or both." />
      <AdvertisementForm />
    </section>
  );
}
