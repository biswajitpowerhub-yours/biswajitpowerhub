"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { dbMessage } from "@/lib/format";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  firstIssue,
  scooterSchema,
  storagePathSchema,
  type ActionResult,
  type ScooterInput,
} from "@/lib/schemas";

export async function saveScooter(
  id: string | null,
  input: ScooterInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = scooterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const payload = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    specifications: parsed.data.specifications,
    colours: parsed.data.colours,
    display_order: parsed.data.displayOrder,
    status: parsed.data.status,
  };

  if (!id) {
    const { data, error } = await supabase
      .from("scooters")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) {
      return {
        ok: false,
        message: dbMessage(error ?? {}, "Another model already uses this address.", "Could not save this model."),
      };
    }
    invalidatePublicContent();
    redirect(`/admin/scooters/${data.id}?saved=1`);
  }

  const { error } = await supabase.from("scooters").update(payload).eq("id", id);
  if (error) {
    return {
      ok: false,
      message: dbMessage(error, "Another model already uses this address.", "Could not save this model."),
    };
  }
  invalidatePublicContent();
  redirect(`/admin/scooters/${id}?saved=1`);
}

export async function archiveScooter(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("scooters")
    .update({ status: "archived" })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not archive this model." };
  invalidatePublicContent();
  return { ok: true };
}

export async function addScooterImage(
  scooterId: string,
  storagePath: string,
  alt: string,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const path = storagePathSchema.safeParse(storagePath);
  if (!path.success || !path.data.startsWith("scooters/")) {
    return { ok: false, message: "Upload a JPEG, PNG, or WebP image." };
  }
  const { count } = await supabase
    .from("scooter_images")
    .select("id", { count: "exact", head: true })
    .eq("scooter_id", scooterId);
  const { error } = await supabase.from("scooter_images").insert({
    scooter_id: scooterId,
    storage_path: path.data,
    alt: alt.trim().slice(0, 160),
    display_order: count ?? 0,
  });
  if (error) return { ok: false, message: "Could not save this photograph." };
  invalidatePublicContent();
  return { ok: true };
}

export async function updateScooterImage(
  id: string,
  alt: string,
  displayOrder: number,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 9999) {
    return { ok: false, message: "Enter a display order from 0 to 9999." };
  }
  const { error } = await supabase
    .from("scooter_images")
    .update({ alt: alt.trim().slice(0, 160), display_order: displayOrder })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not update this photograph." };
  invalidatePublicContent();
  return { ok: true };
}

export async function deleteScooterImage(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("scooter_images")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return { ok: false, message: "Could not remove this photograph." };
  const { error: deleteError } = await supabase.from("scooter_images").delete().eq("id", id);
  if (deleteError) return { ok: false, message: "Could not remove this photograph." };
  await supabase.storage.from("media").remove([data.storage_path]);
  invalidatePublicContent();
  return { ok: true };
}
