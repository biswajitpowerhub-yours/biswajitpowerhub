import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { FinanceSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Finance",
  description: "EMI and financing assistance at Biswajit Power Hub.",
};

export default async function FinancePage() {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <PageShell title="Finance facilities" lede="EMI options and help with the paperwork.">
        <FinanceSection showroom={site.showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
