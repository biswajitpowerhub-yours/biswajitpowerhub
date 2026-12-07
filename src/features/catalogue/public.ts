import { cacheLife, cacheTag } from "next/cache";
import {
  mapProfile,
  officialSettings,
  profileIsEmpty,
  type ShowroomProfile,
} from "@/features/showroom/content";
import { asNumber, safeAccent, safeHttpUrl, safeMapsEmbed } from "@/lib/format";
import { mapHours, mapPhones, mapSocial, mapSpecs, mapStrings, one } from "@/lib/json";
import { mediaUrl } from "@/lib/media";
import {
  isWithinSchedule,
  quotePrice,
  type PriceOffer,
  type PriceQuote,
} from "@/lib/pricing";
import type { SettingsInput } from "@/lib/schemas";
import { createPublicClient } from "@/lib/supabase/public";

export type Availability = "in_stock" | "limited" | "out_of_stock" | "on_order";

export type Showroom = {
  name: string;
  tagline: string;
  subtitle: string;
  logoUrl: string | null;
  logoPath: string | null;
  phones: { label: string; number: string }[];
  whatsapp: string | null;
  address: string | null;
  mapsUrl: string | null;
  mapsEmbedUrl: string | null;
  openingHours: { label: string; hours: string }[];
  socialLinks: { platform: string; url: string }[];
  metaTitle: string | null;
  metaDescription: string | null;
  accentColor: string;
  profile: ShowroomProfile;
};

export type PublicImage = { url: string; alt: string };

export type PublicVariant = {
  id: string;
  battery: {
    id: string;
    brand: string;
    name: string;
    chemistry: string;
    voltage: number;
    capacityAh: number;
    warranty: string;
  };
  rangeKm: number | null;
  chargingTime: string | null;
  availability: Availability;
  displayOrder: number;
  price: PriceQuote;
};

export type PublicScooter = {
  id: string;
  name: string;
  slug: string;
  description: string;
  specifications: { label: string; value: string }[];
  colours: string[];
  images: PublicImage[];
  variants: PublicVariant[];
  displayOrder: number;
};

export type PublicAd = {
  id: string;
  title: string;
  href: string | null;
  desktopUrl: string | null;
  mobileUrl: string | null;
  displayOrder: number;
};

export type PublicSite = {
  configured: boolean;
  showroom: Showroom;
  scooters: PublicScooter[];
  advertisements: PublicAd[];
};

const availabilities = ["in_stock", "limited", "out_of_stock", "on_order"] as const;

export function emptyShowroom(): Showroom {
  return showroomFromSettings(officialSettings(), null);
}

export function emptyPublicSite(): PublicSite {
  return {
    configured: false,
    showroom: emptyShowroom(),
    scooters: [],
    advertisements: [],
  };
}

export async function getPublicShowroom(): Promise<Showroom> {
  "use cache";
  cacheLife("catalogue");
  cacheTag("showroom");

  const supabase = createPublicClient();
  if (!supabase) return emptyShowroom();
  const { data, error } = await supabase.from("showroom_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error("Could not load showroom details.");
  return mapShowroom(data);
}

type BatteryRow = {
  id: string;
  brand: string;
  name: string;
  chemistry: string;
  voltage: number | string;
  capacity_ah: number | string;
  warranty: string;
  status: string;
};

type VariantRow = {
  id: string;
  selling_price: number | string;
  range_km: number | string | null;
  charging_time: string | null;
  availability: string;
  display_order: number;
  status: string;
  batteries: BatteryRow | BatteryRow[] | null;
};

type ScooterRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  specifications: unknown;
  colours: unknown;
  display_order: number;
  scooter_images: {
    storage_path: string;
    alt: string;
    display_order: number;
  }[] | null;
  variants: VariantRow[] | null;
};

type OfferRow = {
  id: string;
  name: string;
  discount_type: "fixed" | "percentage";
  discount_value: number | string;
  scope: "global" | "models" | "variants";
  starts_at: string | null;
  ends_at: string | null;
  is_enabled: boolean;
  offer_scooters: { scooter_id: string }[] | null;
  offer_variants: { variant_id: string }[] | null;
};

function availabilityOf(value: string): Availability {
  return availabilities.includes(value as Availability)
    ? (value as Availability)
    : "in_stock";
}

export async function getPublicSite(): Promise<PublicSite> {
  "use cache";
  cacheLife("catalogue");
  cacheTag("catalogue");
  cacheTag("showroom");

  const supabase = createPublicClient();
  if (!supabase) return emptyPublicSite();

  const [settingsResult, scooterResult, offerResult, adResult] = await Promise.all([
    supabase.from("showroom_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("scooters")
      .select(
        `id, name, slug, description, specifications, colours, display_order,
         scooter_images (storage_path, alt, display_order),
         variants (
           id, selling_price, range_km, charging_time, availability, display_order, status,
           batteries (id, brand, name, chemistry, voltage, capacity_ah, warranty, status)
         )`,
      )
      .eq("status", "published")
      .order("display_order", { ascending: true }),
    supabase
      .from("offers")
      .select(
        `id, name, discount_type, discount_value, scope, starts_at, ends_at, is_enabled,
         offer_scooters (scooter_id),
         offer_variants (variant_id)`,
      )
      .eq("is_enabled", true),
    supabase
      .from("advertisements")
      .select("id, title, link_url, desktop_path, mobile_path, display_order, starts_at, ends_at, is_enabled")
      .eq("is_enabled", true)
      .order("display_order", { ascending: true }),
  ]);

  if (settingsResult.error || scooterResult.error || offerResult.error || adResult.error) {
    throw new Error("Could not load showroom data.");
  }

  const now = new Date();
  const offers: PriceOffer[] = ((offerResult.data ?? []) as OfferRow[])
    .map((row) => ({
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
    }))
    .filter((offer) => offer.discountValue > 0);

  const scooters = ((scooterResult.data ?? []) as ScooterRow[])
    .map((row) => mapScooter(row, offers, now))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));

  const advertisements = (adResult.data ?? [])
    .filter(
      (row) =>
        row.is_enabled &&
        isWithinSchedule(row.starts_at, row.ends_at, now) &&
        (row.desktop_path || row.mobile_path),
    )
    .map((row) => ({
      id: row.id,
      title: row.title,
      href: safeHttpUrl(row.link_url),
      desktopUrl: mediaUrl(row.desktop_path),
      mobileUrl: mediaUrl(row.mobile_path),
      displayOrder: row.display_order,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return {
    configured: true,
    showroom: mapShowroom(settingsResult.data),
    scooters,
    advertisements,
  };
}

export async function loadPublicSite() {
  try {
    return { site: await getPublicSite(), unavailable: false as const };
  } catch (error) {
    console.error(error);
    return { site: emptyPublicSite(), unavailable: true as const };
  }
}

function showroomFromSettings(settings: SettingsInput, logoUrl: string | null): Showroom {
  return {
    name: settings.name,
    tagline: settings.tagline,
    subtitle: settings.subtitle,
    logoUrl,
    logoPath: settings.logoPath,
    phones: settings.phones,
    whatsapp: settings.whatsapp,
    address: settings.address,
    mapsUrl: safeHttpUrl(settings.mapsUrl),
    mapsEmbedUrl: safeMapsEmbed(settings.mapsEmbedUrl),
    openingHours: settings.openingHours,
    socialLinks: settings.socialLinks.flatMap((link) => {
      const url = safeHttpUrl(link.url);
      return url ? [{ platform: link.platform, url }] : [];
    }),
    metaTitle: settings.metaTitle,
    metaDescription: settings.metaDescription,
    accentColor: safeAccent(settings.accentColor),
    profile: settings.profile,
  };
}

function mapShowroom(row: {
  name: string;
  tagline: string | null;
  subtitle: string | null;
  logo_path: string | null;
  phones: unknown;
  whatsapp: string | null;
  address: string | null;
  maps_url: string | null;
  maps_embed_url: string | null;
  opening_hours: unknown;
  social_links: unknown;
  meta_title: string | null;
  meta_description: string | null;
  accent_color: string | null;
  profile?: unknown;
} | null): Showroom {
  if (!row) return emptyShowroom();
  const profile = mapProfile(row.profile);
  const phones = mapPhones(row.phones);
  const address = row.address?.trim() || null;
  const whatsapp = row.whatsapp?.trim() || null;
  if (!phones.length && !address && !whatsapp && profileIsEmpty(profile)) {
    const official = emptyShowroom();
    return {
      ...official,
      logoPath: row.logo_path,
      logoUrl: mediaUrl(row.logo_path),
    };
  }
  return {
    name: row.name,
    tagline: row.tagline ?? "",
    subtitle: row.subtitle ?? "",
    logoUrl: mediaUrl(row.logo_path),
    logoPath: row.logo_path,
    phones,
    whatsapp,
    address,
    mapsUrl: safeHttpUrl(row.maps_url),
    mapsEmbedUrl: safeMapsEmbed(row.maps_embed_url),
    openingHours: mapHours(row.opening_hours),
    socialLinks: mapSocial(row.social_links).flatMap((link) => {
      const url = safeHttpUrl(link.url);
      return url ? [{ platform: link.platform, url }] : [];
    }),
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    accentColor: safeAccent(row.accent_color),
    profile: {
      ...profile,
      philosophy: profile.philosophy || row.subtitle || "",
    },
  };
}

function mapScooter(row: ScooterRow, offers: PriceOffer[], now: Date): PublicScooter {
  const images = (row.scooter_images ?? [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .flatMap((image) => {
      const url = mediaUrl(image.storage_path);
      if (!url) return [];
      return [{ url, alt: image.alt || row.name }];
    });

  const variants = (row.variants ?? [])
    .flatMap((variant) => {
      if (variant.status !== "active") return [];
      const battery = one(variant.batteries);
      if (!battery || battery.status !== "active") return [];
      const voltage = asNumber(battery.voltage);
      const capacityAh = asNumber(battery.capacity_ah);
      const sellingPrice = asNumber(variant.selling_price);
      if (voltage === null || capacityAh === null || sellingPrice === null) return [];
      return [{
        id: variant.id,
        battery: {
          id: battery.id,
          brand: battery.brand,
          name: battery.name,
          chemistry: battery.chemistry,
          voltage,
          capacityAh,
          warranty: battery.warranty,
        },
        rangeKm: asNumber(variant.range_km),
        chargingTime: variant.charging_time?.trim() || null,
        availability: availabilityOf(variant.availability),
        displayOrder: variant.display_order,
        price: quotePrice(sellingPrice, offers, row.id, variant.id, now),
      } satisfies PublicVariant];
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.price.discounted - b.price.discounted);

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    specifications: mapSpecs(row.specifications),
    colours: mapStrings(row.colours),
    images,
    variants,
    displayOrder: row.display_order,
  };
}
