import { SettingsForm } from "@/components/admin/settings-form";
import { AdminHeader, SavedNotice } from "@/components/admin/ui";
import { getAdminSettings } from "@/features/admin/queries";

export const metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [settings, query] = await Promise.all([getAdminSettings(), searchParams]);
  return (
    <section>
      <AdminHeader title="Showroom settings" description="Identity, contact details, services, warranty and the text on the public site." />
      <SavedNotice saved={query.saved === "1"} />
      <SettingsForm initial={settings} />
    </section>
  );
}
