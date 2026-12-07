export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function formatInr(amount: number) {
  const whole = Number.isInteger(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(amount);
}

export function telHref(number: string) {
  const cleaned = number.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : null;
}

export function whatsAppHref(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export function safeHttpUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function safeMapsEmbed(value: string | null | undefined) {
  const url = safeHttpUrl(value);
  if (!url) return null;
  const host = new URL(url).hostname;
  const allowed =
    host === "www.google.com" ||
    host === "google.com" ||
    host === "maps.google.com" ||
    host.endsWith(".google.com");
  return allowed ? url : null;
}

function relativeLuminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g);
  if (!channels) return null;
  const [red, green, blue] = channels.map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function hasReadableContrastOnWhite(value: string | null | undefined) {
  if (!value || !/^#[0-9a-fA-F]{6}$/.test(value)) return false;
  const luminance = relativeLuminance(value);
  return luminance !== null && 1.05 / (luminance + 0.05) >= 4.5;
}

export function safeColor(value: string | null | undefined, fallback: string) {
  return hasReadableContrastOnWhite(value) ? value! : fallback;
}

export function safeAccent(value: string | null | undefined) {
  return safeColor(value, "#0C7C8C");
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function toDateTimeLocal(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatSchedule(startsAt: string | null, endsAt: string | null) {
  const format = (iso: string) =>
    new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  if (startsAt && endsAt) return `${format(startsAt)} – ${format(endsAt)}`;
  if (startsAt) return `From ${format(startsAt)}`;
  if (endsAt) return `Until ${format(endsAt)}`;
  return "Always";
}

export function dbMessage(
  error: { code?: string; message?: string },
  duplicate: string,
  fallback: string,
) {
  if (error.code === "23505") return duplicate;
  return fallback;
}

export const AVAILABILITY_LABELS = {
  in_stock: "In stock",
  limited: "Limited stock",
  out_of_stock: "Out of stock",
  on_order: "Available on order",
} as const;

export const STATUS_LABELS = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
  active: "Active",
} as const;
