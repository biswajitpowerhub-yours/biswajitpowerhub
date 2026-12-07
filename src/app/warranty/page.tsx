import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { WarrantySection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Warranty",
  description: "Motor, controller and battery warranty periods at Biswajit Power Hub.",
};

export default async function WarrantyPage() {
  const showroom = await getPublicShowroom();
  return (
    <SiteFrame showroom={showroom}>
      <PageShell title="Warranty" lede="Motor, controller and battery cover for scooters bought here.">
        <WarrantySection showroom={showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
