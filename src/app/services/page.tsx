import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { ServicesSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Services",
  description: "Electric scooters, batteries, spare parts, servicing and repairs at Biswajit Power Hub.",
};

export default async function ServicesPage() {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <PageShell
        title="Products and services"
        lede="Electric scooters, batteries, spare parts, servicing and repairs."
        wide
      >
        <ServicesSection showroom={site.showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
