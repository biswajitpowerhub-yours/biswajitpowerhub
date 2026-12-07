"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  batterySchema,
  firstIssue,
  type ActionResult,
  type BatteryInput,
} from "@/lib/schemas";

export async function saveBattery(
  id: string | null,
  input: BatteryInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = batterySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const payload = {
    brand: parsed.data.brand,
    name: parsed.data.name,
    chemistry: parsed.data.chemistry,
    voltage: parsed.data.voltage,
    capacity_ah: parsed.data.capacityAh,
    warranty: parsed.data.warranty,
    status: parsed.data.status,
  };

  if (!id) {
    const { data, error } = await supabase
      .from("batteries")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) return { ok: false, message: "Could not save this battery." };
    invalidatePublicContent();
    redirect(`/admin/batteries/${data.id}?saved=1`);
  }

  const { error } = await supabase.from("batteries").update(payload).eq("id", id);
  if (error) return { ok: false, message: "Could not save this battery." };
  invalidatePublicContent();
  redirect(`/admin/batteries/${id}?saved=1`);
}

export async function archiveBattery(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("batteries")
    .update({ status: "archived" })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not archive this battery." };
  invalidatePublicContent();
  return { ok: true };
}
