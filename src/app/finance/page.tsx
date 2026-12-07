import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { FinanceSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "Finance",
  description: "EMI and financing assistance at Biswajit Power Hub.",
};

export default async function FinancePage() {
  const showroom = await getPublicShowroom();
  return (
    <SiteFrame showroom={showroom}>
      <PageShell title="Finance facilities" lede="EMI options and help with the paperwork.">
        <FinanceSection showroom={showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
