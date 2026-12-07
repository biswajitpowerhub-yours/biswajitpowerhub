import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { WarrantySection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Warranty",
  description: "Motor, controller and battery warranty periods at Biswajit Power Hub.",
};

export default async function WarrantyPage() {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <PageShell title="Warranty" lede="Motor, controller and battery cover for scooters bought here.">
        <WarrantySection showroom={site.showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
