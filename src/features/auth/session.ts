import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";

export async function getLoginState() {
  const supabase = await createServerSupabase();
  if (!supabase) return { configured: false, isAdmin: false };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { configured: true, isAdmin: false };
  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return { configured: true, isAdmin: Boolean(admin) };
}
