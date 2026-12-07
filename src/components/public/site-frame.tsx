import Link from "next/link";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import Image from "next/image";
import { SiteHeader } from "@/components/public/site-header";
import type { Showroom } from "@/features/catalogue/public";

const footerLinks = [
  { href: "/scooters", label: "Models" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/warranty", label: "Warranty" },
  { href: "/support", label: "After-sales" },
  { href: "/finance", label: "Finance" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export function Footer({ showroom, year }: { showroom: Showroom; year: number }) {
  return (
    <footer className="mt-auto bg-[color-mix(in_oklch,var(--primary),black_58%)] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-semibold">{showroom.name}</p>
          {showroom.address ? <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">{showroom.address}</p> : null}
          {showroom.openingHours.length > 0 ? (
            <p className="mt-3 text-sm text-white/75">
              {showroom.openingHours.map((row) => `${row.label}, ${row.hours}`).join(" · ")}
            </p>
          ) : null}
        </div>
        <div>
          <p className="text-sm font-medium text-white/60">Call</p>
          {showroom.phones.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm">
              {showroom.phones.map((phone) => (
                <li key={phone.number}>
                  <a className="inline-flex min-h-11 items-center hover:underline" href={`tel:${phone.number.replace(/[^\d+]/g, "")}`}>
                    {phone.number}
                    <span className="text-white/60"> · {phone.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <nav aria-label="Information">
          <p className="text-sm font-medium text-white/60">Pages</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link className="inline-flex h-11 items-center text-sm text-white/85 hover:text-white" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
            {showroom.socialLinks.map((link) => (
              <li key={link.url}>
                <a
                  className="inline-flex h-11 items-center text-sm text-white/85 hover:text-white"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.platform}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/15 px-4 py-4 text-center text-xs text-white/60">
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
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:px-4">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 py-1">
          <Image src={showroom.logoUrl ?? "/brand/logo.png"} alt="" width={78} height={32} className="h-9 w-auto shrink-0" />
          <span className="truncate text-sm font-semibold tracking-tight sm:text-base">{showroom.name}</span>
        </Link>
      </div>
    </header>
  );
}
