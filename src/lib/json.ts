export type Spec = { label: string; value: string };
export type Phone = { label: string; number: string };
export type OpeningHour = { label: string; hours: string };
export type SocialLink = { platform: string; url: string };

export function mapSpecs(value: unknown): Spec[] {
  if (!Array.isArray(value)) return [];
  const specs: Spec[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.label !== "string" || typeof record.value !== "string") continue;
    const label = record.label.trim();
    const specValue = record.value.trim();
    if (!label || !specValue) continue;
    specs.push({ label, value: specValue });
  }
  return specs;
}

export function mapStrings(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function mapPhones(value: unknown): Phone[] {
  if (!Array.isArray(value)) return [];
  const phones: Phone[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.number !== "string" || !record.number.trim()) continue;
    phones.push({
      label:
        typeof record.label === "string" && record.label.trim()
          ? record.label.trim()
          : "Phone",
      number: record.number.trim(),
    });
  }
  return phones;
}

export function mapHours(value: unknown): OpeningHour[] {
  if (!Array.isArray(value)) return [];
  const hours: OpeningHour[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.label !== "string" || typeof record.hours !== "string") continue;
    if (!record.label.trim() || !record.hours.trim()) continue;
    hours.push({ label: record.label.trim(), hours: record.hours.trim() });
  }
  return hours;
}

export function mapSocial(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  const links: SocialLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.platform !== "string" || typeof record.url !== "string") continue;
    if (!record.platform.trim() || !record.url.trim()) continue;
    links.push({ platform: record.platform.trim(), url: record.url.trim() });
  }
  return links;
}

export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}
