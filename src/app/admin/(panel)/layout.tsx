import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";

export const instant = false;

export const metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-4 py-8 text-sm text-muted-foreground">Loading admin…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
