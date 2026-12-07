import { notFound } from "next/navigation";
import { ScooterForm } from "@/components/admin/scooter-form";
import { ScooterImages } from "@/components/admin/scooter-images";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import { getAdminScooter } from "@/features/admin/queries";

export const metadata = { title: "Edit model" };

export default async function EditScooterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const scooter = await getAdminScooter(id);
  if (!scooter) notFound();

  return (
    <section>
      <AdminHeader title={scooter.name} />
      <SavedNotice saved={query.saved === "1"} />
      <ScooterForm
        id={scooter.id}
        initial={{
          name: scooter.name,
          slug: scooter.slug,
          description: scooter.description,
          status: scooter.status,
          displayOrder: scooter.displayOrder,
          specifications: scooter.specifications,
          colours: scooter.colours,
        }}
      />
      <ScooterImages scooter={scooter} />
    </section>
  );
}
