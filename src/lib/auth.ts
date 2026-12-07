import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export async function requireAdmin() {
  // Always read the request before deciding. Otherwise a build without
  // credentials can cache a redirect and serve it to signed-in staff.
  await cookies();
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/admin/login?error=config");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !admin) redirect("/admin/login?error=forbidden");

  return { supabase, user };
}
