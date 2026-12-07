import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { AboutSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicSite } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "About",
  description: "About Biswajit Power Hub, an electric scooter showroom and service centre in Berhampore.",
};

export default async function AboutPage() {
  const site = await getPublicSite();
  return (
    <SiteFrame showroom={site.showroom}>
      <PageShell title="About us" lede={site.showroom.profile.philosophy || site.showroom.tagline}>
        <AboutSection showroom={site.showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
