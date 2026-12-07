import Link from "next/link";
import { PageShell } from "@/components/public/page-shell";
import { SiteFrame } from "@/components/public/site-frame";
import { emptyShowroom, getPublicSite } from "@/features/catalogue/public";

export default async function NotFound() {
  let showroom = emptyShowroom();
  try {
    showroom = (await getPublicSite()).showroom;
  } catch {
    showroom = emptyShowroom();
  }

  return (
    <SiteFrame showroom={showroom}>
      <PageShell
        title="This page is not available"
        lede="The link may be out of date, or the model is no longer published."
      >
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
        >
          Back to the showroom
        </Link>
      </PageShell>
    </SiteFrame>
  );
}
