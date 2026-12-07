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

async function replaceLinks(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  offerId: string,
  input: OfferInput,
) {
  const { error: scooterDeleteError } = await supabase
    .from("offer_scooters")
    .delete()
    .eq("offer_id", offerId);
  const { error: variantDeleteError } = await supabase
    .from("offer_variants")
    .delete()
    .eq("offer_id", offerId);
  if (scooterDeleteError || variantDeleteError) {
    return "Could not update where this offer applies.";
  }

  if (input.scope === "models" && input.scooterIds.length > 0) {
    const { error } = await supabase.from("offer_scooters").insert(
      input.scooterIds.map((scooterId) => ({ offer_id: offerId, scooter_id: scooterId })),
    );
    if (error) return "Could not attach the selected models.";
  }

  if (input.scope === "variants" && input.variantIds.length > 0) {
    const { error } = await supabase.from("offer_variants").insert(
      input.variantIds.map((variantId) => ({ offer_id: offerId, variant_id: variantId })),
    );
    if (error) return "Could not attach the selected variants.";
  }

  return null;
}

export async function saveOffer(
  id: string | null,
  input: OfferInput,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = offerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const payload = {
    name: parsed.data.name,
    discount_type: parsed.data.discountType,
    discount_value: parsed.data.discountValue,
    scope: parsed.data.scope,
    starts_at: parsed.data.startsAt,
    ends_at: parsed.data.endsAt,
    is_enabled: parsed.data.isEnabled,
  };

  let offerId = id;
  if (!offerId) {
    const { data, error } = await supabase
      .from("offers")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) return { ok: false, message: "Could not save this offer." };
    offerId = data.id;
  } else {
    const { error } = await supabase.from("offers").update(payload).eq("id", offerId);
    if (error) return { ok: false, message: "Could not save this offer." };
  }

  if (!offerId) return { ok: false, message: "Could not save this offer." };

  const linkError = await replaceLinks(supabase, offerId, parsed.data);
  if (linkError) return { ok: false, message: linkError };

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
