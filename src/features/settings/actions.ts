"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { invalidatePublicContent } from "@/lib/invalidate";
import {
  firstIssue,
  settingsSchema,
  type ActionResult,
  type SettingsInput,
} from "@/lib/schemas";

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };

  const { data: existing, error: existingError } = await supabase
    .from("showroom_settings")
    .select("logo_path")
    .eq("id", 1)
    .single();
  if (existingError) return { ok: false, message: "Could not save showroom settings." };

  const { error } = await supabase
    .from("showroom_settings")
    .update({
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      subtitle: parsed.data.profile.philosophy || parsed.data.subtitle,
      logo_path: parsed.data.logoPath,
      phones: parsed.data.phones,
      whatsapp: parsed.data.whatsapp,
      address: parsed.data.address,
      maps_url: parsed.data.mapsUrl,
      maps_embed_url: parsed.data.mapsEmbedUrl,
      opening_hours: parsed.data.openingHours,
      social_links: parsed.data.socialLinks,
      meta_title: parsed.data.metaTitle,
      meta_description: parsed.data.metaDescription,
      accent_color: parsed.data.accentColor,
      profile: parsed.data.profile,
    })
    .eq("id", 1);

  if (error) {
    const missingProfile = /profile/i.test(error.message);
    return {
      ok: false,
      message: missingProfile
        ? "Run the latest database migration, then save again."
        : "Could not save showroom settings.",
    };
  }

  if (existing.logo_path && existing.logo_path !== parsed.data.logoPath) {
    await supabase.storage.from("media").remove([existing.logo_path]);
  }

  invalidatePublicContent();
  redirect("/admin/settings?saved=1");
}
