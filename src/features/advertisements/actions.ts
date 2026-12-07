"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  advertisementSchema,
  firstIssue,
  type ActionResult,
  type AdvertisementInput,
} from "@/lib/schemas";

async function removeReplaced(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  previous: string | null,
  next: string | null,
) {
  if (previous && previous !== next) {
    await supabase.storage.from("media").remove([previous]);
  }
}

export async function saveAdvertisement(
  id: string | null,
  input: AdvertisementInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = advertisementSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const payload = {
    title: parsed.data.title,
    link_url: parsed.data.linkUrl,
    desktop_path: parsed.data.desktopPath,
    mobile_path: parsed.data.mobilePath,
    display_order: parsed.data.displayOrder,
    starts_at: parsed.data.startsAt,
    ends_at: parsed.data.endsAt,
    is_enabled: parsed.data.isEnabled,
  };

  if (!id) {
    const { data, error } = await supabase
      .from("advertisements")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) return { ok: false, message: "Could not save this advertisement." };
    invalidatePublicContent();
    redirect(`/admin/advertisements/${data.id}?saved=1`);
  }

  const { data: existing, error: existingError } = await supabase
    .from("advertisements")
    .select("desktop_path, mobile_path")
    .eq("id", id)
    .maybeSingle();
  if (existingError || !existing) {
    return { ok: false, message: "Could not save this advertisement." };
  }

  const { error } = await supabase.from("advertisements").update(payload).eq("id", id);
  if (error) return { ok: false, message: "Could not save this advertisement." };

  await removeReplaced(supabase, existing.desktop_path, parsed.data.desktopPath);
  await removeReplaced(supabase, existing.mobile_path, parsed.data.mobilePath);
  invalidatePublicContent();
  redirect(`/admin/advertisements/${id}?saved=1`);
}

export async function deleteAdvertisement(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("advertisements")
    .select("desktop_path, mobile_path")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return { ok: false, message: "Could not delete this advertisement." };
  const { error: deleteError } = await supabase.from("advertisements").delete().eq("id", id);
  if (deleteError) return { ok: false, message: "Could not delete this advertisement." };
  const paths = [data.desktop_path, data.mobile_path].filter((path): path is string => Boolean(path));
  if (paths.length > 0) await supabase.storage.from("media").remove(paths);
  invalidatePublicContent();
  return { ok: true };
}
