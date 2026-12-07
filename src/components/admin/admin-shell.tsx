"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { BatteryCharging, Boxes, LayoutDashboard, Megaphone, Percent, Settings2, Store } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/scooters", label: "Scooter models", icon: Store },
  { href: "/admin/batteries", label: "Batteries", icon: BatteryCharging },
  { href: "/admin/variants", label: "Variants & pricing", icon: Boxes },
  { href: "/admin/offers", label: "Offers", icon: Percent },
  { href: "/admin/advertisements", label: "Advertisements", icon: Megaphone },
  { href: "/admin/settings", label: "Showroom settings", icon: Settings2 },
];

function active(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Nav({ pathname }: { pathname: string }) {
  return (
    <nav className="grid gap-1 px-3 py-3" aria-label="Admin">
      {links.map(({ icon: Icon, ...link }) => {
        const current = active(pathname, link.href);
        return (
        <Link
          key={link.href}
          href={link.href}
          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${current ? "bg-primary/10 font-semibold text-primary" : "text-foreground/75 hover:bg-muted hover:text-foreground"}`}
          aria-current={current ? "page" : undefined}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          <span>{link.label}</span>
        </Link>
        );
      })}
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
    <div className="min-h-full bg-muted/60 md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-white md:min-h-screen md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 py-4 md:px-5 md:py-6">
          <Link href="/admin" className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Store className="size-5" aria-hidden /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold tracking-tight">Showroom</span>
              <span className="block text-xs text-muted-foreground">Admin workspace</span>
            </span>
          </Link>
        </div>
        <div className="hidden border-t border-border md:block">
          <Nav pathname={pathname} />
        </div>
        <details className="border-t border-border md:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 text-sm font-medium marker:hidden">
            <span>{links.find((link) => active(pathname, link.href))?.label ?? "Navigation"}</span>
            <span className="text-muted-foreground">Menu</span>
          </summary>
          <nav className="grid gap-1 px-3 pb-3" aria-label="Admin mobile">
            {links.map(({ icon: Icon, ...link }) => {
              const current = active(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(event) => {
                    const details = event.currentTarget.closest("details");
                    if (details) details.open = false;
                  }}
                  className={`flex min-h-12 items-center gap-3 rounded-lg px-3 text-base ${current ? "bg-primary/10 font-semibold text-primary" : "text-foreground/75 hover:bg-muted hover:text-foreground"}`}
                  aria-current={current ? "page" : undefined}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </details>
        <div className="hidden border-t border-border p-4 md:fixed md:inset-x-0 md:bottom-0 md:block md:w-[248px] md:bg-white">
          <p className="truncate text-xs text-muted-foreground" title={email}>{email}</p>
          <form action={signOut} className="mt-3">
            <Button type="submit" variant="outline" className="w-full">Sign out</Button>
          </form>
        </div>
      </aside>
      <main id="content" className="min-w-0 px-4 py-6 sm:px-6 md:px-8 md:py-8">
        <div className="mx-auto w-full max-w-5xl">{children}</div>
        <div className="mx-auto mt-8 flex max-w-5xl items-center justify-between border-t border-border pt-5 md:hidden">
          <p className="max-w-[70%] truncate text-xs text-muted-foreground">{email}</p>
          <form action={signOut}>
            <Button type="submit" variant="outline" size="sm">Sign out</Button>
          </form>
        </div>
      </main>
    </div>
  );
}
