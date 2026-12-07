"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { dbMessage } from "@/lib/format";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  firstIssue,
  variantSchema,
  type ActionResult,
  type VariantInput,
} from "@/lib/schemas";

export async function saveVariant(
  id: string | null,
  input: VariantInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = variantSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const payload = {
    scooter_id: parsed.data.scooterId,
    battery_id: parsed.data.batteryId,
    selling_price: parsed.data.sellingPrice,
    range_km: parsed.data.rangeKm,
    charging_time: parsed.data.chargingTime.trim() || null,
    availability: parsed.data.availability,
    display_order: parsed.data.displayOrder,
    status: parsed.data.status,
  };

  const duplicate = "This battery is already linked to that model.";

  if (!id) {
    const { data, error } = await supabase
      .from("variants")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) {
      return { ok: false, message: dbMessage(error ?? {}, duplicate, "Could not save this variant.") };
    }
    invalidatePublicContent();
    redirect(`/admin/variants/${data.id}?saved=1`);
  }

  const { error } = await supabase.from("variants").update(payload).eq("id", id);
  if (error) return { ok: false, message: dbMessage(error, duplicate, "Could not save this variant.") };
  invalidatePublicContent();
  redirect(`/admin/variants/${id}?saved=1`);
}

export async function archiveVariant(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("variants")
    .update({ status: "archived" })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not archive this variant." };
  invalidatePublicContent();
  return { ok: true };
}
