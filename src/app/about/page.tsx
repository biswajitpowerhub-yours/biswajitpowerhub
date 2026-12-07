import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { AboutSection } from "@/components/public/showroom-profile";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";

export const metadata: Metadata = {
  title: "About",
  description: "About Biswajit Power Hub, an electric scooter showroom and service centre in Berhampore.",
};

export default async function AboutPage() {
  const showroom = await getPublicShowroom();
  return (
    <SiteFrame showroom={showroom}>
      <PageShell title="About us" lede={showroom.profile.philosophy || showroom.tagline}>
        <AboutSection showroom={showroom} page />
      </PageShell>
    </SiteFrame>
  );
}
