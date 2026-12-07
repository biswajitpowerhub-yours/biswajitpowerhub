import "server-only";
import { mapProfile, officialSettings, profileIsEmpty } from "@/features/showroom/content";
import { requireAdmin } from "@/lib/auth";
import { asNumber, safeAccent } from "@/lib/format";
import { mapHours, mapPhones, mapSocial, mapSpecs, mapStrings } from "@/lib/json";
import { mediaUrl } from "@/lib/media";
import { isOfferActive, isWithinSchedule, quotePrice, type PriceOffer, type PriceQuote } from "@/lib/pricing";
import type { Availability } from "@/features/catalogue/public";
import type {
  AdvertisementInput,
  BatteryInput,
  OfferInput,
  ScooterInput,
  SettingsInput,
  VariantInput,
} from "@/lib/schemas";

export type AdminScooter = ScooterInput & {
  id: string;
  images: {
    id: string;
    path: string;
    url: string | null;
    alt: string;
    displayOrder: number;
  }[];
};

export type AdminBattery = BatteryInput & { id: string };

export type AdminVariant = VariantInput & {
  id: string;
  scooterName: string;
  batteryLabel: string;
  customerPrice: PriceQuote;
};

export type AdminOffer = OfferInput & { id: string };
export type AdminAdvertisement = AdvertisementInput & {
  id: string;
  desktopUrl: string | null;
  mobileUrl: string | null;
};

export type AdminOption = { id: string; label: string };

const availabilities = ["in_stock", "limited", "out_of_stock", "on_order"] as const;

function availabilityOf(value: string): Availability {
  return availabilities.includes(value as Availability)
    ? (value as Availability)
    : "in_stock";
}

async function client() {
  const { supabase } = await requireAdmin();
  return supabase;
}

export async function getDashboard() {
  const supabase = await client();
  const [scooters, batteries, variants, offers, ads] = await Promise.all([
    supabase.from("scooters").select("status"),
    supabase.from("batteries").select("status"),
    supabase.from("variants").select("status"),
    supabase.from("offers").select("is_enabled, starts_at, ends_at, discount_type, discount_value"),
    supabase.from("advertisements").select("is_enabled, starts_at, ends_at"),
  ]);
  if (scooters.error || batteries.error || variants.error || offers.error || ads.error) {
    throw new Error("Could not load the dashboard.");
  }
  const now = new Date();
  const scooterRows = scooters.data ?? [];
  const batteryRows = batteries.data ?? [];
  const variantRows = variants.data ?? [];

  return {
    scooterTotal: scooterRows.length,
    scooterPublished: scooterRows.filter((row) => row.status === "published").length,
    batteryTotal: batteryRows.length,
    batteryActive: batteryRows.filter((row) => row.status === "active").length,
    variantTotal: variantRows.length,
    variantActive: variantRows.filter((row) => row.status === "active").length,
    offerTotal: offers.data?.length ?? 0,
    offerActive: (offers.data ?? []).filter((offer) =>
      isOfferActive({
        isEnabled: offer.is_enabled,
        startsAt: offer.starts_at,
        endsAt: offer.ends_at,
      }, now) && (asNumber(offer.discount_value) ?? 0) > 0,
    ).length,
    adTotal: ads.data?.length ?? 0,
    adVisible: (ads.data ?? []).filter((ad) =>
      ad.is_enabled && isWithinSchedule(ad.starts_at, ad.ends_at, now),
    ).length,
  };
}

export async function listAdminScooters() {
  const supabase = await client();
  const { data, error } = await supabase
    .from("scooters")
    .select("id, name, slug, status, display_order")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error("Could not load models.");
  return data ?? [];
}

export async function getAdminScooter(id: string): Promise<AdminScooter | null> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("scooters")
    .select(
      `id, name, slug, description, specifications, colours, display_order, status,
       scooter_images (id, storage_path, alt, display_order)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this model.");
  if (!data) return null;
  const status = data.status === "published" || data.status === "archived" ? data.status : "draft";
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description ?? "",
    status,
    displayOrder: data.display_order,
    specifications: mapSpecs(data.specifications),
    colours: mapStrings(data.colours),
    images: (data.scooter_images ?? [])
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .map((image) => ({
        id: image.id,
        path: image.storage_path,
        url: mediaUrl(image.storage_path),
        alt: image.alt,
        displayOrder: image.display_order,
      })),
  };
}

export async function listAdminBatteries() {
  const supabase = await client();
  const { data, error } = await supabase
    .from("batteries")
    .select("id, brand, name, chemistry, voltage, capacity_ah, warranty, status")
    .order("brand", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error("Could not load batteries.");
  return (data ?? []).map((row) => ({
    id: row.id,
    brand: row.brand,
    name: row.name,
    chemistry: row.chemistry,
    voltage: asNumber(row.voltage) ?? 0,
    capacityAh: asNumber(row.capacity_ah) ?? 0,
    warranty: row.warranty,
    status: row.status === "archived" ? "archived" as const : "active" as const,
  }));
}

export async function getAdminBattery(id: string): Promise<AdminBattery | null> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("batteries")
    .select("id, brand, name, chemistry, voltage, capacity_ah, warranty, status")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this battery.");
  if (!data) return null;
  return {
    id: data.id,
    brand: data.brand,
    name: data.name,
    chemistry: data.chemistry,
    voltage: asNumber(data.voltage) ?? 0,
    capacityAh: asNumber(data.capacity_ah) ?? 0,
    warranty: data.warranty,
    status: data.status === "archived" ? "archived" : "active",
  };
}

export async function listBatteryChemistries(): Promise<string[]> {
  const supabase = await client();
  const { data, error } = await supabase.from("batteries").select("chemistry");
  if (error) throw new Error("Could not load battery types.");
  return [...new Set((data ?? []).map((row) => row.chemistry).filter(Boolean))];
}

export async function listAdminVariants(): Promise<AdminVariant[]> {
  const supabase = await client();
  const [variantsResult, offersResult] = await Promise.all([
    supabase
      .from("variants")
      .select(
        `id, scooter_id, battery_id, selling_price, range_km, charging_time, availability, display_order, status,
         scooters (name),
         batteries (brand, name)`,
      )
      .order("display_order", { ascending: true }),
    supabase
      .from("offers")
      .select(
        `id, name, discount_type, discount_value, scope, starts_at, ends_at, is_enabled,
         offer_scooters (scooter_id), offer_variants (variant_id)`,
      ),
  ]);
  if (variantsResult.error || offersResult.error) throw new Error("Could not load variants.");

  const offers: PriceOffer[] = (offersResult.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    discountType: row.discount_type,
    discountValue: asNumber(row.discount_value) ?? 0,
    scope: row.scope,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isEnabled: row.is_enabled,
    scooterIds: (row.offer_scooters ?? []).map((item) => item.scooter_id),
    variantIds: (row.offer_variants ?? []).map((item) => item.variant_id),
  }));
  const now = new Date();

  return (variantsResult.data ?? []).map((row) => {
    const scooter = Array.isArray(row.scooters) ? row.scooters[0] : row.scooters;
    const battery = Array.isArray(row.batteries) ? row.batteries[0] : row.batteries;
    const sellingPrice = asNumber(row.selling_price) ?? 0;
    return {
      id: row.id,
      scooterId: row.scooter_id,
      batteryId: row.battery_id,
      sellingPrice,
      rangeKm: asNumber(row.range_km),
      chargingTime: row.charging_time ?? "",
      availability: availabilityOf(row.availability),
      displayOrder: row.display_order,
      status: row.status === "archived" ? "archived" as const : "active" as const,
      scooterName: scooter?.name ?? "Model",
      batteryLabel: battery ? `${battery.brand} ${battery.name}` : "Battery",
      customerPrice: quotePrice(sellingPrice, offers, row.scooter_id, row.id, now),
    };
  });
}

export async function getAdminVariant(id: string) {
  const supabase = await client();
  const { data: row, error } = await supabase
    .from("variants")
    .select(`id, scooter_id, battery_id, selling_price, range_km, charging_time, availability, display_order, status, scooters (name), batteries (brand, name)`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this variant.");
  if (!row) return null;
  const scooter = Array.isArray(row.scooters) ? row.scooters[0] : row.scooters;
  const battery = Array.isArray(row.batteries) ? row.batteries[0] : row.batteries;
  return {
    id: row.id,
    scooterId: row.scooter_id,
    batteryId: row.battery_id,
    sellingPrice: asNumber(row.selling_price) ?? 0,
    rangeKm: asNumber(row.range_km),
    chargingTime: row.charging_time ?? "",
    availability: availabilityOf(row.availability),
    displayOrder: row.display_order,
    status: row.status === "archived" ? "archived" as const : "active" as const,
    scooterName: scooter?.name ?? "Model",
    batteryLabel: battery ? `${battery.brand} ${battery.name}` : "Battery",
  };
}

export async function listAdminOffers(): Promise<AdminOffer[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("offers")
    .select(
      `id, name, discount_type, discount_value, scope, starts_at, ends_at, is_enabled,
       offer_scooters (scooter_id), offer_variants (variant_id)`,
    )
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load offers.");
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    discountType: row.discount_type,
    discountValue: asNumber(row.discount_value) ?? 0,
    scope: row.scope,
    scooterIds: (row.offer_scooters ?? []).map((item) => item.scooter_id),
    variantIds: (row.offer_variants ?? []).map((item) => item.variant_id),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isEnabled: row.is_enabled,
  }));
}

export async function getAdminOffer(id: string) {
  const supabase = await client();
  const { data, error } = await supabase
    .from("offers")
    .select("id, name, discount_type, discount_value, scope, starts_at, ends_at, is_enabled, offer_scooters (scooter_id), offer_variants (variant_id)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this offer.");
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    discountType: data.discount_type,
    discountValue: asNumber(data.discount_value) ?? 0,
    scope: data.scope,
    scooterIds: (data.offer_scooters ?? []).map((item) => item.scooter_id),
    variantIds: (data.offer_variants ?? []).map((item) => item.variant_id),
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    isEnabled: data.is_enabled,
  };
}

export async function listAdminAdvertisements(): Promise<AdminAdvertisement[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("advertisements")
    .select("id, title, link_url, desktop_path, mobile_path, display_order, starts_at, ends_at, is_enabled")
    .order("display_order", { ascending: true });
  if (error) throw new Error("Could not load advertisements.");
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    linkUrl: row.link_url,
    desktopPath: row.desktop_path,
    mobilePath: row.mobile_path,
    desktopUrl: mediaUrl(row.desktop_path),
    mobileUrl: mediaUrl(row.mobile_path),
    displayOrder: row.display_order,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isEnabled: row.is_enabled,
  }));
}

export async function getAdminAdvertisement(id: string) {
  const supabase = await client();
  const { data, error } = await supabase
    .from("advertisements")
    .select("id, title, link_url, desktop_path, mobile_path, display_order, starts_at, ends_at, is_enabled")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this advertisement.");
  if (!data) return null;
  return {
    id: data.id,
    title: data.title,
    linkUrl: data.link_url,
    desktopPath: data.desktop_path,
    mobilePath: data.mobile_path,
    desktopUrl: mediaUrl(data.desktop_path),
    mobileUrl: mediaUrl(data.mobile_path),
    displayOrder: data.display_order,
    startsAt: data.starts_at,
    endsAt: data.ends_at,
    isEnabled: data.is_enabled,
  };
}

export async function getAdminSettings(): Promise<SettingsInput & { logoUrl: string | null }> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("showroom_settings")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw new Error("Could not load showroom settings.");
  const profile = mapProfile(data.profile);
  const phones = mapPhones(data.phones);
  const logoUrl = mediaUrl(data.logo_path);
  if (!phones.length && !data.address && !data.whatsapp && profileIsEmpty(profile)) {
    return { ...officialSettings(), logoPath: data.logo_path, logoUrl };
  }
  const settings: SettingsInput = {
    name: data.name,
    tagline: data.tagline ?? "",
    subtitle: data.subtitle ?? "",
    logoPath: data.logo_path,
    phones,
    whatsapp: data.whatsapp,
    address: data.address,
    mapsUrl: data.maps_url,
    mapsEmbedUrl: data.maps_embed_url,
    openingHours: mapHours(data.opening_hours),
    socialLinks: mapSocial(data.social_links),
    metaTitle: data.meta_title,
    metaDescription: data.meta_description,
    accentColor: safeAccent(data.accent_color),
    profile: {
      ...profile,
      philosophy: profile.philosophy || data.subtitle || "",
    },
  };
  return { ...settings, logoUrl };
}

export async function listScooterOptions(): Promise<AdminOption[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("scooters")
    .select("id, name, status")
    .neq("status", "archived")
    .order("name");
  if (error) throw new Error("Could not load models.");
  return (data ?? []).map((row) => ({ id: row.id, label: row.name }));
}

export async function listBatteryOptions(): Promise<AdminOption[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("batteries")
    .select("id, brand, name, status")
    .eq("status", "active")
    .order("brand");
  if (error) throw new Error("Could not load batteries.");
  return (data ?? []).map((row) => ({
    id: row.id,
    label: `${row.brand} ${row.name}`,
  }));
}

export async function listVariantOptions(): Promise<AdminOption[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("variants")
    .select("id, scooters (name), batteries (brand, name)")
    .eq("status", "active")
    .order("display_order", { ascending: true });
  if (error) throw new Error("Could not load variants.");
  return (data ?? []).map((row) => {
    const scooter = Array.isArray(row.scooters) ? row.scooters[0] : row.scooters;
    const battery = Array.isArray(row.batteries) ? row.batteries[0] : row.batteries;
    return { id: row.id, label: `${scooter?.name ?? "Model"} · ${battery ? `${battery.brand} ${battery.name}` : "Battery"}` };
  });
}
