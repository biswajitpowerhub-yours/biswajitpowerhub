"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  firstIssue,
  offerSchema,
  type ActionResult,
  type OfferInput,
} from "@/lib/schemas";

export async function saveOffer(
  id: string | null,
  input: OfferInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = offerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const { data: offerId, error } = await supabase.rpc("save_offer_with_links", {
    p_offer_id: id,
    p_name: parsed.data.name,
    p_discount_type: parsed.data.discountType,
    p_discount_value: parsed.data.discountValue,
    p_scope: parsed.data.scope,
    p_starts_at: parsed.data.startsAt,
    p_ends_at: parsed.data.endsAt,
    p_is_enabled: parsed.data.isEnabled,
    p_scooter_ids: parsed.data.scooterIds,
    p_variant_ids: parsed.data.variantIds,
  });

  if (error || typeof offerId !== "string") {
    return { ok: false, message: "Could not save this offer. Please try again." };
  }

  invalidatePublicContent();
  redirect(`/admin/offers/${offerId}?saved=1`);
}

export async function deleteOffer(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("offers").delete().eq("id", id);
  if (error) return { ok: false, message: "Could not delete this offer." };
  invalidatePublicContent();
  return { ok: true };
}
