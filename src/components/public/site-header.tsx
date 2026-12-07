"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ContactIcons } from "@/components/public/contact-actions";
import type { Showroom } from "@/features/catalogue/public";

const links = [
  { href: "/scooters", label: "Models" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/warranty", label: "Warranty" },
  { href: "/support", label: "After-sales" },
  { href: "/finance", label: "Finance" },
  { href: "/contact", label: "Contact" },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/scooters") return pathname === href || pathname.startsWith("/scooters/");
  return pathname === href;
}

export function SiteHeader({ showroom }: { showroom: Showroom }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 pt-[env(safe-area-inset-top)] shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:px-4">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 py-1 lg:flex-none">
          <Image
            src={showroom.logoUrl ?? "/brand/logo.png"}
            alt=""
            width={78}
            height={32}
            priority
            className="h-9 w-auto shrink-0"
          />
          <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
            {showroom.name}
          </span>
        </Link>
        <nav className="ml-auto hidden items-center lg:flex" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.href} href={link.href} current={isCurrent(pathname, link.href)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden sm:block">
          <ContactIcons showroom={showroom} />
        </div>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg text-foreground lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-border px-3 py-2 lg:hidden" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              className={`flex h-11 items-center rounded-lg px-3 text-sm ${isCurrent(pathname, link.href) ? "bg-secondary font-medium text-primary" : ""}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

function NavLink({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex h-10 items-center rounded-lg px-2.5 text-sm ${current ? "bg-secondary font-medium text-primary" : "text-foreground/80 hover:text-foreground"}`}
    >
      {children}
    </Link>
  );
}
