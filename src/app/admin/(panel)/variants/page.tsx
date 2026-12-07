import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminHeader, AdminList, AdminListItem, EmptyState } from "@/components/admin/ui";
import { listAdminVariants } from "@/features/admin/queries";
import { archiveVariant } from "@/features/variants/actions";
import { AVAILABILITY_LABELS, formatInr } from "@/lib/format";

export const metadata = { title: "Variants" };

export default async function VariantsPage() {
  const variants = await listAdminVariants();
  return (
    <section>
      <AdminHeader
        title="Variants"
        description="Each row is one model and battery, with its own selling price."
        href="/admin/variants/new"
        action="Add variant"
      />
      {variants.length === 0 ? (
        <EmptyState>No variants yet.</EmptyState>
      ) : (
        <AdminList>
          {variants.map((variant) => (
            <AdminListItem key={variant.id}>
              <div>
                <p className="font-medium">
                  {variant.scooterName} · {variant.batteryLabel}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatInr(variant.sellingPrice)}
                  {variant.customerPrice.savings > 0
                    ? ` · Customers pay ${formatInr(variant.customerPrice.discounted)}`
                    : ""}
                  {" · "}
                  {AVAILABILITY_LABELS[variant.availability]}
                  {" · "}
                  {variant.status === "active" ? "Active" : "Archived"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/variants/${variant.id}`} className="inline-flex h-11 items-center text-sm font-medium">
                  Edit
                </Link>
                {variant.status === "active" ? (
                  <ConfirmButton
                    label="Archive"
                    title="Archive this variant?"
                    description="The selling price is kept. The combination will be hidden from the website."
                    confirmLabel="Archive"
                    action={archiveVariant.bind(null, variant.id)}
                  />
                ) : null}
              </div>
            </AdminListItem>
          ))}
        </AdminList>
      )}
    </section>
  );
}
