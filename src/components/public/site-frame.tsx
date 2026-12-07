import Link from "next/link";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import Image from "next/image";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import type { Showroom } from "@/features/catalogue/public";
import { telHref, whatsAppHref } from "@/lib/format";

const footerLinks = [
  { href: "/scooters", label: "Models" },
  { href: "/contact", label: "Contact" },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export function Footer({ showroom, year }: { showroom: Showroom; year: number }) {
  const phone = showroom.phones[0];
  const call = phone ? telHref(phone.number) : null;
  const whatsapp = showroom.whatsapp ? whatsAppHref(showroom.whatsapp) : null;

  return (
    <footer className="mt-auto border-t border-primary/20 bg-[color-mix(in_oklch,var(--primary),black_58%)] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-wide">{showroom.name}</p>
          {showroom.address ? (
            <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-white/70 sm:text-sm">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span className="line-clamp-2">{showroom.address}</span>
            </p>
          ) : null}
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-1.5 border-y border-white/15 py-1 lg:border-0 lg:py-0">
          {footerLinks.map((link) => (
            <Link key={link.href} className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm text-white/85 hover:bg-white/10 hover:text-white" href={link.href}>
              {link.label}
            </Link>
          ))}
          {call ? (
            <a href={call} className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-primary hover:bg-white/90 lg:ml-0">
              <Phone className="size-4" aria-hidden /> Call
            </a>
          ) : null}
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/30 px-3 text-sm font-medium text-white hover:bg-white/10">
              <MessageCircle className="size-4" aria-hidden /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
          ) : null}
        </nav>
      </div>
      <p className="border-t border-white/15 px-4 py-2.5 text-center text-[11px] text-white/60">
        © {year} {showroom.name}
      </p>
    </footer>
  );
}

export async function SiteFrame({
  showroom,
  children,
}: {
  showroom: Showroom;
  children: React.ReactNode;
}) {
  const year = await getCurrentYear();
  return (
    <>
      <Suspense fallback={<HeaderFallback showroom={showroom} />}>
        <SiteHeader showroom={showroom} />
      </Suspense>
      <main id="content" className="flex-1">
        {children}
      </main>
      <Footer showroom={showroom} year={year} />
    </>
  );
}

function HeaderFallback({ showroom }: { showroom: Showroom }) {
  const call = showroom.phones[0] ? telHref(showroom.phones[0].number) : null;
  const whatsapp = showroom.whatsapp ? whatsAppHref(showroom.whatsapp) : null;
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:px-4">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 py-1">
          <Image src={showroom.logoUrl ?? "/brand/logo.png"} alt="" width={78} height={32} className="h-9 w-auto shrink-0" />
          <span className="truncate text-sm font-semibold tracking-tight sm:text-base">{showroom.name}</span>
        </Link>
        {call ? <a href={call} aria-label="Call showroom" className="inline-flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Phone className="size-4" aria-hidden /></a> : null}
        {whatsapp ? <a href={whatsapp} aria-label="Chat on WhatsApp" target="_blank" rel="noopener noreferrer" className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-primary"><MessageCircle className="size-4" aria-hidden /></a> : null}
      </div>
    </header>
  );
}
