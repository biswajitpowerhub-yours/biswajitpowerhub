import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getLoginState } from "@/features/auth/session";

export const instant = false;

export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<p className="px-4 py-8 text-sm text-muted-foreground">Loading…</p>}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const [session, params] = await Promise.all([getLoginState(), searchParams]);
  if (session.isAdmin) redirect("/admin");
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  return <LoginForm configured={session.configured} forbidden={error === "forbidden"} />;
}
