"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import type { Showroom } from "@/features/catalogue/public";
import { telHref, whatsAppHref } from "@/lib/format";

const links = [
  { href: "/scooters", label: "Models" },
  { href: "/contact", label: "Contact" },
];

function isCurrent(pathname: string, href: string) {
  return href === "/scooters"
    ? pathname === href || pathname.startsWith("/scooters/")
    : pathname === href;
}

export function SiteHeader({ showroom }: { showroom: Showroom }) {
  const pathname = usePathname();
  const phone = showroom.phones[0];
  const call = phone ? telHref(phone.number) : null;
  const whatsapp = showroom.whatsapp ? whatsAppHref(showroom.whatsapp) : null;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 pt-[env(safe-area-inset-top)] shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-6 lg:flex-nowrap lg:gap-6 lg:px-8">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 py-1 lg:flex-none">
          <Image
            src={showroom.logoUrl ?? "/brand/logo.png"}
            alt=""
            width={78}
            height={32}
            priority
            className="h-9 w-auto shrink-0"
          />
          <span className="truncate text-sm font-semibold tracking-tight sm:text-base">{showroom.name}</span>
        </Link>

        <nav className="order-3 flex w-full items-center gap-2 border-t border-border pt-1 lg:order-none lg:ml-auto lg:w-auto lg:border-0 lg:pt-0" aria-label="Primary">
          {links.map((link) => {
            const current = isCurrent(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium ${current ? "bg-secondary text-primary" : "text-foreground/75 hover:bg-muted hover:text-foreground"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {call ? (
            <a
              href={call}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 sm:px-4"
            >
              <Phone className="size-4" aria-hidden />
              <span className="hidden sm:inline">Call{phone ? ` ${phone.number}` : ""}</span>
              <span className="sm:hidden">Call</span>
            </a>
          ) : null}
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-white text-primary hover:bg-secondary"
            >
              <MessageCircle className="size-5" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
