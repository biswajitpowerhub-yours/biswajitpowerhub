"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/scooters", label: "Scooters" },
  { href: "/admin/batteries", label: "Batteries" },
  { href: "/admin/variants", label: "Variants" },
  { href: "/admin/offers", label: "Offers" },
  { href: "/admin/advertisements", label: "Advertisements" },
  { href: "/admin/settings", label: "Settings" },
];

function active(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Nav({ pathname }: { pathname: string }) {
  return (
    <nav className="grid px-2 py-2" aria-label="Admin">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`flex h-11 items-center rounded-md px-3 text-sm ${active(pathname, link.href) ? "bg-muted font-medium" : ""}`}
          aria-current={active(pathname, link.href) ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="min-h-full bg-muted md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b border-border bg-white md:min-h-full md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin" className="text-sm font-semibold">
            Showroom admin
          </Link>
          <details className="md:hidden">
            <summary className="flex h-11 cursor-pointer list-none items-center text-sm">
              Menu
            </summary>
            <Nav pathname={pathname} />
          </details>
        </div>
        <div className="hidden md:block">
          <Nav pathname={pathname} />
        </div>
        <form action={signOut} className="hidden px-4 py-4 md:block">
          <p className="mb-2 truncate text-xs text-muted-foreground">{email}</p>
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      </aside>
      <div id="content" className="px-4 py-6 md:px-8">
        <div className="mx-auto w-full max-w-4xl">{children}</div>
        <form action={signOut} className="mx-auto mt-8 max-w-4xl md:hidden">
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
