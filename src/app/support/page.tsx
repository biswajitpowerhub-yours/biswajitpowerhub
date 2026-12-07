import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { AfterSalesSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "After-sales",
  description: "Free servicing and after-sales support at Biswajit Power Hub.",
};

export default async function SupportPage() {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <PageShell title="After-sales support" lede="Free scheduled servicing and help after you ride home.">
        <AfterSalesSection showroom={site.showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
