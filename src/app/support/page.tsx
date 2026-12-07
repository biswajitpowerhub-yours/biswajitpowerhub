import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { AfterSalesSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "After-sales",
  description: "Free servicing and after-sales support at Biswajit Power Hub.",
};

export default async function SupportPage() {
  const showroom = await getPublicShowroom();
  return (
    <SiteFrame showroom={showroom}>
      <PageShell title="After-sales support" lede="Free scheduled servicing and help after you ride home.">
        <AfterSalesSection showroom={showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
