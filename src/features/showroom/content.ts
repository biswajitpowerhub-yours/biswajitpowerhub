import { safeColor, safeHttpUrl } from "@/lib/format";
import type { SettingsInput } from "@/lib/schemas";

export const BRAND_BLUE = "#0C7C8C";
export const BRAND_RED = "#B42318";
export const CONTACT_GREEN = "#0C7C8C";

const LEGACY_THEME = new Set(["#1d4ed8", "#166534", "#c8102e"]);

/** Keeps an older default blue or green from overriding the teal showroom theme. */
export function themeColor(color: string, fallback: string) {
  if (LEGACY_THEME.has(color.trim().toLowerCase())) return fallback;
  return color || fallback;
}

const MAPS_QUERY = "Nimtala, Chunakhali, Berhampore, Murshidabad, West Bengal 742149";

export const OFFICIAL_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`;
export const OFFICIAL_MAPS_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&output=embed`;

export type ShowroomProfile = SettingsInput["profile"];

export function officialSettings(): SettingsInput {
  return {
    name: "BISWAJIT POWER HUB",
    tagline: "Powering Every Ride",
    subtitle: "Real Products. Real People. Real Trust.",
    logoPath: null,
    phones: [
      { label: "WhatsApp & Call", number: "+91 9635505436" },
      { label: "Additional Call", number: "+91 9775441797" },
    ],
    whatsapp: "+91 9635505436",
    address:
      "Nimtala (Near Punjab National Bank), Chunakhali, Berhampore, Murshidabad, West Bengal – 742149.",
    mapsUrl: OFFICIAL_MAPS_URL,
    mapsEmbedUrl: OFFICIAL_MAPS_EMBED,
    openingHours: [{ label: "Monday to Sunday", hours: "9:00 AM – 8:30 PM" }],
    socialLinks: [],
    metaTitle: "BISWAJIT POWER HUB",
    metaDescription:
      "Biswajit Power Hub is your local destination for electric mobility in Berhampore, Murshidabad, West Bengal.",
    accentColor: BRAND_BLUE,
    profile: {
      shortName: "BPH",
      philosophy: "Real Products. Real People. Real Trust.",
      category: "Electric Scooters, Batteries & Spare Parts",
      businessType: "Electric vehicle showroom and service centre",
      website: "https://biswajitpowerhub.in",
      languages: ["English", "Bengali"],
      area: "Nimtala, Chunakhali",
      town: "Berhampore",
      landmark: "Near Punjab National Bank",
      district: "Murshidabad",
      state: "West Bengal",
      pinCode: "742149",
      country: "India",
      about: [
        "Biswajit Power Hub is your local destination for electric mobility in Berhampore, Murshidabad, West Bengal.",
        "We specialise in electric scooters, Graphine and Lithium LFP batteries, battery upgrades, spare parts, accessories, servicing and repairs.",
        "Our commitment extends beyond selling electric scooters. With complimentary scheduled servicing, motor and controller warranty coverage, battery warranty options, EMI facilities and dedicated after-sales support, we aim to provide a convenient electric vehicle ownership experience.",
      ],
      mission: "Our mission is to make electric mobility more accessible, affordable and sustainable for everyone.",
      services: [
        "Electric scooter sales",
        "Graphine (Acid) batteries",
        "Lithium batteries",
        "Lithium LFP batteries",
        "Battery replacements and upgrades",
        "Electric scooter spare parts",
        "Electric scooter accessories",
        "Free servicing",
        "Paid servicing and maintenance",
        "Electric scooter repairs",
        "After-sales support",
        "EMI and financing assistance",
        "Customer purchase guidance",
      ],
      warranties: [
        { component: "Motor", period: "1 year" },
        { component: "Controller", period: "1 year" },
        { component: "Graphine (Acid) battery", period: "1 year" },
        { component: "Lithium battery", period: "2 years" },
        { component: "Lithium Pro battery", period: "3 years" },
      ],
      warrantyNote: "All warranties are subject to the applicable product warranty terms and conditions.",
      afterSales: [
        "Complimentary scheduled servicing for eligible scooter purchases.",
        "Regular vehicle maintenance and inspection.",
        "Motor and controller warranty assistance.",
        "Battery health checking and replacement assistance.",
        "Electrical and mechanical repair support.",
        "Spare parts replacement.",
        "Paid servicing after complimentary service entitlement.",
        "Assistance with warranty claims.",
        "Ongoing customer support after purchase.",
      ],
      finance: [
        "Bajaj Finance EMI options.",
        "Instalment-based purchase assistance.",
        "Customer guidance regarding financing and documentation.",
      ],
      financeNote: "Finance subject to lender eligibility and approval.",
      highlights: [
        "1 Year Motor Warranty",
        "1 Year Controller Warranty",
        "Up to 3 Years Battery Warranty",
        "Free Scheduled Servicing",
        "Easy EMI Options",
        "Spare Parts & Accessories",
        "After-Sales Support",
        "Open 7 Days a Week",
      ],
      termsNote:
        "Warranty, complimentary servicing and financing are subject to applicable terms and conditions.",
      secondaryColor: BRAND_RED,
      contactColor: CONTACT_GREEN,
    },
  };
}

function textList(value: unknown, max: number, count: number) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, count)
    .map((item) => item.slice(0, max));
}

export function mapProfile(value: unknown): ShowroomProfile {
  const fallback = officialSettings().profile;
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const warranties = Array.isArray(record.warranties)
    ? record.warranties.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>;
        if (typeof row.component !== "string" || typeof row.period !== "string") return [];
        const component = row.component.trim();
        const period = row.period.trim();
        if (!component || !period) return [];
        return [{ component: component.slice(0, 80), period: period.slice(0, 40) }];
      })
    : [];

  return {
    shortName: text(record.shortName, 20),
    philosophy: text(record.philosophy, 200),
    category: text(record.category, 160),
    businessType: text(record.businessType, 160),
    website: safeHttpUrl(typeof record.website === "string" ? record.website : null),
    languages: textList(record.languages, 40, 8),
    area: text(record.area, 160),
    town: text(record.town, 80),
    landmark: text(record.landmark, 160),
    district: text(record.district, 80),
    state: text(record.state, 80),
    pinCode: text(record.pinCode, 12),
    country: text(record.country, 80),
    about: textList(record.about, 800, 6),
    mission: text(record.mission, 400),
    services: textList(record.services, 240, 20),
    warranties: warranties.slice(0, 12),
    warrantyNote: text(record.warrantyNote, 300),
    afterSales: textList(record.afterSales, 240, 16),
    finance: textList(record.finance, 240, 12),
    financeNote: text(record.financeNote, 300),
    highlights: textList(record.highlights, 120, 12),
    termsNote: text(record.termsNote, 300),
    secondaryColor: safeColor(
      typeof record.secondaryColor === "string" ? record.secondaryColor : null,
      fallback.secondaryColor,
    ),
    contactColor: safeColor(
      typeof record.contactColor === "string" ? record.contactColor : null,
      fallback.contactColor,
    ),
  };
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function profileIsEmpty(profile: ShowroomProfile) {
  return (
    profile.about.length === 0 &&
    profile.services.length === 0 &&
    profile.highlights.length === 0 &&
    profile.warranties.length === 0
  );
}
