import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { ServicesSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Services",
  description: "Electric scooters, batteries, spare parts, servicing and repairs at Biswajit Power Hub.",
};

export default async function ServicesPage() {
  const showroom = await getPublicShowroom();
  return (
    <SiteFrame showroom={showroom}>
      <PageShell
        title="Products and services"
        lede="Electric scooters, batteries, spare parts, servicing and repairs."
        wide
      >
        <ServicesSection showroom={showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
