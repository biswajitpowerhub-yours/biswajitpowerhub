"use client";

import { useActionState } from "react";
import { signIn } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({
  configured,
  forbidden,
}: {
  configured: boolean;
  forbidden: boolean;
}) {
  const [state, action, pending] = useActionState(signIn, null);

  return (
    <main id="content" className="mx-auto flex min-h-full max-w-sm flex-col justify-center px-4 py-16">
      <h1 className="text-xl font-semibold tracking-tight">Admin sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Staff access only. There is no public registration.
      </p>
      {!configured ? (
        <p className="mt-6 text-sm">
          Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then restart the app.
        </p>
      ) : (
        <form action={action} className="mt-6 grid gap-4">
          {forbidden ? (
            <p role="alert" className="text-sm text-destructive">
              This account is not an administrator.
            </p>
          ) : null}
          {state && !state.ok ? (
            <p role="alert" className="text-sm text-destructive">
              {state.message}
            </p>
          ) : null}
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      )}
    </main>
  );
}
