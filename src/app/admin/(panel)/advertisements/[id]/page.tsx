import { notFound } from "next/navigation";
import { AdvertisementForm } from "@/components/admin/advertisement-form";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import { getAdminAdvertisement } from "@/features/admin/queries";

export const metadata = { title: "Edit advertisement" };

export default async function EditAdvertisementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const ad = await getAdminAdvertisement(id);
  if (!ad) notFound();

  return (
    <section>
      <AdminHeader title={ad.title} />
      <SavedNotice saved={query.saved === "1"} />
      <AdvertisementForm id={ad.id} initial={ad} />
    </section>
  );
}
