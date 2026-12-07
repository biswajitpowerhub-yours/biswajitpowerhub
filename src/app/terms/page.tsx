import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { SiteFrame } from "@/components/public/site-frame";
import { getPublicShowroom } from "@/features/catalogue/public";
import { TERMS_VERSION, termsAcknowledgment, termsSections } from "@/features/showroom/terms";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Official terms and conditions of Biswajit Power Hub. T&C v17, August 2026.",
};

export default async function TermsPage() {
  const showroom = await getPublicShowroom();

  return (
    <SiteFrame showroom={showroom}>
      <PageShell title="Terms and conditions" lede={`${showroom.name} · ${TERMS_VERSION}`}>
      <article>
        {termsSections.map((section) => (
          <section key={section.titleEn} className="mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold">{section.titleEn}</h2>
            <p className="text-sm text-muted-foreground" lang="bn">
              {section.titleBn}
            </p>
            <div className="mt-4 space-y-5 text-sm leading-6">
              {section.clauses.map((clause) => (
                <div key={clause.en} className="space-y-2">
                  <p>{clause.en}</p>
                  <p className="text-muted-foreground" lang="bn">{clause.bn}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
        <section className="mt-8 border-t border-border pt-6">
          <h2 className="text-lg font-semibold">Acknowledgment</h2>
          <p className="text-sm text-muted-foreground" lang="bn">
            স্বীকৃতি
          </p>
          <div className="mt-4 space-y-2 text-sm leading-6">
            <p>{termsAcknowledgment.en}</p>
            <p lang="bn">{termsAcknowledgment.bn}</p>
          </div>
          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt>Customer signature</dt>
              <dd lang="bn" className="text-muted-foreground">
                গ্রাহকের স্বাক্ষর
              </dd>
            </div>
            <div>
              <dt>Date / তারিখ</dt>
            </div>
            <div>
              <dt>For Biswajit Power Hub (Authorised Signatory)</dt>
              <dd lang="bn" className="text-muted-foreground">
                বিশ্বজিৎ পাওয়ার হাব-এর পক্ষে (অনুমোদিত স্বাক্ষরকারী)
              </dd>
            </div>
          </dl>
        </section>
        <footer className="mt-8 border-t border-border pt-4 text-sm text-muted-foreground">
          <p>Biswajit Power Hub | Nimtala, Berhampore, Murshidabad, West Bengal</p>
          <p className="mt-1">+91 96355 05436 | {TERMS_VERSION}</p>
        </footer>
      </article>
      </PageShell>
    </SiteFrame>
  );
}
