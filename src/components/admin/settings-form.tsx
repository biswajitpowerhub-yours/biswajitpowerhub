"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/features/settings/actions";
import { ImagePicker } from "@/components/admin/image-picker";
import { Field, FormError } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BRAND_BLUE, BRAND_RED, CONTACT_GREEN } from "@/features/showroom/content";
import { firstIssue, settingsSchema, type SettingsInput } from "@/lib/schemas";

type Draft = {
  name: string;
  tagline: string;
  logoPath: string | null;
  phones: { label: string; number: string }[];
  whatsapp: string;
  address: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  openingHours: { label: string; hours: string }[];
  socialLinks: { platform: string; url: string }[];
  metaTitle: string;
  metaDescription: string;
  accentColor: string;
  shortName: string;
  philosophy: string;
  category: string;
  businessType: string;
  website: string;
  languages: string;
  area: string;
  town: string;
  landmark: string;
  district: string;
  state: string;
  pinCode: string;
  country: string;
  about: string;
  mission: string;
  services: string;
  warranties: { component: string; period: string }[];
  warrantyNote: string;
  afterSales: string;
  finance: string;
  financeNote: string;
  highlights: string;
  termsNote: string;
  secondaryColor: string;
  contactColor: string;
};

function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function paragraphs(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { profile } = initial;
  const [values, setValues] = useState<Draft>({
    name: initial.name,
    tagline: initial.tagline,
    logoPath: initial.logoPath,
    phones: initial.phones,
    whatsapp: initial.whatsapp ?? "",
    address: initial.address ?? "",
    mapsUrl: initial.mapsUrl ?? "",
    mapsEmbedUrl: initial.mapsEmbedUrl ?? "",
    openingHours: initial.openingHours,
    socialLinks: initial.socialLinks,
    metaTitle: initial.metaTitle ?? "",
    metaDescription: initial.metaDescription ?? "",
    accentColor: initial.accentColor,
    shortName: profile.shortName,
    philosophy: profile.philosophy,
    category: profile.category,
    businessType: profile.businessType,
    website: profile.website ?? "",
    languages: profile.languages.join(", "),
    area: profile.area,
    town: profile.town,
    landmark: profile.landmark,
    district: profile.district,
    state: profile.state,
    pinCode: profile.pinCode,
    country: profile.country,
    about: profile.about.join("\n\n"),
    mission: profile.mission,
    services: profile.services.join("\n"),
    warranties: profile.warranties,
    warrantyNote: profile.warrantyNote,
    afterSales: profile.afterSales.join("\n"),
    finance: profile.finance.join("\n"),
    financeNote: profile.financeNote,
    highlights: profile.highlights.join("\n"),
    termsNote: profile.termsNote,
    secondaryColor: profile.secondaryColor,
    contactColor: profile.contactColor,
  });

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = settingsSchema.safeParse({
          name: values.name,
          tagline: values.tagline,
          subtitle: values.philosophy,
          logoPath: values.logoPath,
          phones: values.phones,
          whatsapp: values.whatsapp,
          address: values.address,
          mapsUrl: values.mapsUrl,
          mapsEmbedUrl: values.mapsEmbedUrl,
          openingHours: values.openingHours,
          socialLinks: values.socialLinks,
          metaTitle: values.metaTitle,
          metaDescription: values.metaDescription,
          accentColor: values.accentColor,
          profile: {
            shortName: values.shortName,
            philosophy: values.philosophy,
            category: values.category,
            businessType: values.businessType,
            website: values.website,
            languages: values.languages.split(",").map((item) => item.trim()).filter(Boolean),
            area: values.area,
            town: values.town,
            landmark: values.landmark,
            district: values.district,
            state: values.state,
            pinCode: values.pinCode,
            country: values.country,
            about: paragraphs(values.about),
            mission: values.mission,
            services: lines(values.services),
            warranties: values.warranties.filter((row) => row.component.trim() || row.period.trim()),
            warrantyNote: values.warrantyNote,
            afterSales: lines(values.afterSales),
            finance: lines(values.finance),
            financeNote: values.financeNote,
            highlights: lines(values.highlights),
            termsNote: values.termsNote,
            secondaryColor: values.secondaryColor,
            contactColor: values.contactColor,
          },
        });
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveSettings(parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      }}
    >
      <FormError message={message} />
      <Section title="Business identity">
        <Field label="Business name" htmlFor="name">
          <Input id="name" value={values.name} onChange={(event) => set("name", event.target.value)} />
        </Field>
        <Field label="Short name" htmlFor="shortName">
          <Input id="shortName" value={values.shortName} onChange={(event) => set("shortName", event.target.value)} />
        </Field>
        <Field label="Tagline" htmlFor="tagline">
          <Input id="tagline" value={values.tagline} onChange={(event) => set("tagline", event.target.value)} />
        </Field>
        <Field label="Brand philosophy" htmlFor="philosophy">
          <Input id="philosophy" value={values.philosophy} onChange={(event) => set("philosophy", event.target.value)} />
        </Field>
        <Field label="Business category" htmlFor="category">
          <Input id="category" value={values.category} onChange={(event) => set("category", event.target.value)} />
        </Field>
        <Field label="Business type" htmlFor="businessType">
          <Input id="businessType" value={values.businessType} onChange={(event) => set("businessType", event.target.value)} />
        </Field>
        <Field label="Languages" htmlFor="languages" hint="Separate languages with commas.">
          <Input id="languages" value={values.languages} onChange={(event) => set("languages", event.target.value)} />
        </Field>
        <ImagePicker folder="branding" label="Logo" value={values.logoPath} onChange={(logoPath) => set("logoPath", logoPath)} />
      </Section>

      <Section title="Showroom and contact">
        <Field label="Address line" htmlFor="area" hint="Area and locality, such as Nimtala, Chunakhali.">
          <Input id="area" value={values.area} onChange={(event) => set("area", event.target.value)} />
        </Field>
        <Field label="Town" htmlFor="town">
          <Input id="town" value={values.town} onChange={(event) => set("town", event.target.value)} />
        </Field>
        <Field label="Landmark" htmlFor="landmark">
          <Input id="landmark" value={values.landmark} onChange={(event) => set("landmark", event.target.value)} />
        </Field>
        <Field label="District" htmlFor="district">
          <Input id="district" value={values.district} onChange={(event) => set("district", event.target.value)} />
        </Field>
        <Field label="State" htmlFor="state">
          <Input id="state" value={values.state} onChange={(event) => set("state", event.target.value)} />
        </Field>
        <Field label="PIN code" htmlFor="pinCode">
          <Input id="pinCode" value={values.pinCode} onChange={(event) => set("pinCode", event.target.value)} />
        </Field>
        <Field label="Country" htmlFor="country">
          <Input id="country" value={values.country} onChange={(event) => set("country", event.target.value)} />
        </Field>
        <Field label="Address shown on the site" htmlFor="address">
          <Textarea id="address" value={values.address} onChange={(event) => set("address", event.target.value)} />
        </Field>
        <Repeater
          title="Phone numbers"
          rows={values.phones}
          onChange={(phones) => set("phones", phones)}
          blank={{ label: "", number: "" }}
          fields={[
            { key: "label", label: "Label" },
            { key: "number", label: "Number" },
          ]}
        />
        <Field label="WhatsApp number" htmlFor="whatsapp">
          <Input id="whatsapp" value={values.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} />
        </Field>
        <Field label="Website" htmlFor="website">
          <Input id="website" value={values.website} onChange={(event) => set("website", event.target.value)} />
        </Field>
        <Repeater
          title="Opening hours"
          rows={values.openingHours}
          onChange={(openingHours) => set("openingHours", openingHours)}
          blank={{ label: "", hours: "" }}
          fields={[
            { key: "label", label: "Days" },
            { key: "hours", label: "Hours" },
          ]}
        />
        <Field label="Google Maps link" htmlFor="maps" hint="Directions customers open. Replace this if you have an exact pin.">
          <Input id="maps" value={values.mapsUrl} onChange={(event) => set("mapsUrl", event.target.value)} />
        </Field>
        <Field label="Map embed URL" htmlFor="embed" hint="Paste the src from Google Maps → Share → Embed a map.">
          <Input id="embed" value={values.mapsEmbedUrl} onChange={(event) => set("mapsEmbedUrl", event.target.value)} />
        </Field>
        <Repeater
          title="Social links"
          rows={values.socialLinks}
          onChange={(socialLinks) => set("socialLinks", socialLinks)}
          blank={{ platform: "", url: "" }}
          fields={[
            { key: "platform", label: "Network" },
            { key: "url", label: "Link" },
          ]}
        />
      </Section>

      <Section title="About">
        <Field label="About" htmlFor="about" hint="One paragraph, then a blank line, then the next paragraph.">
          <Textarea id="about" value={values.about} onChange={(event) => set("about", event.target.value)} />
        </Field>
        <Field label="Mission" htmlFor="mission">
          <Textarea id="mission" value={values.mission} onChange={(event) => set("mission", event.target.value)} />
        </Field>
      </Section>

      <Section title="Products, warranty and support">
        <Field label="Why choose us" htmlFor="highlights" hint="One point per line.">
          <Textarea id="highlights" value={values.highlights} onChange={(event) => set("highlights", event.target.value)} />
        </Field>
        <Field label="Products and services" htmlFor="services" hint="One item per line.">
          <Textarea id="services" value={values.services} onChange={(event) => set("services", event.target.value)} />
        </Field>
        <Repeater
          title="Warranty"
          rows={values.warranties}
          onChange={(warranties) => set("warranties", warranties)}
          blank={{ component: "", period: "" }}
          fields={[
            { key: "component", label: "Component" },
            { key: "period", label: "Period" },
          ]}
        />
        <Field label="Warranty note" htmlFor="warrantyNote">
          <Textarea id="warrantyNote" value={values.warrantyNote} onChange={(event) => set("warrantyNote", event.target.value)} />
        </Field>
        <Field label="Free service and after-sales support" htmlFor="afterSales" hint="One item per line.">
          <Textarea id="afterSales" value={values.afterSales} onChange={(event) => set("afterSales", event.target.value)} />
        </Field>
        <Field label="Finance facilities" htmlFor="finance" hint="One item per line.">
          <Textarea id="finance" value={values.finance} onChange={(event) => set("finance", event.target.value)} />
        </Field>
        <Field label="Finance note" htmlFor="financeNote">
          <Textarea id="financeNote" value={values.financeNote} onChange={(event) => set("financeNote", event.target.value)} />
        </Field>
        <Field label="Terms note" htmlFor="termsNote">
          <Textarea id="termsNote" value={values.termsNote} onChange={(event) => set("termsNote", event.target.value)} />
        </Field>
      </Section>

      <Section title="Branding and metadata">
        <ColorField
          id="accent"
          label="Primary colour"
          hint="Royal blue. Used for headings and links."
          value={values.accentColor}
          fallback={BRAND_BLUE}
          onChange={(accentColor) => set("accentColor", accentColor)}
        />
        <ColorField
          id="secondary"
          label="Secondary colour"
          hint="Red. Used for the short name."
          value={values.secondaryColor}
          fallback={BRAND_RED}
          onChange={(secondaryColor) => set("secondaryColor", secondaryColor)}
        />
        <ColorField
          id="contactColor"
          label="Contact colour"
          hint="Green. Used for call and WhatsApp."
          value={values.contactColor}
          fallback={CONTACT_GREEN}
          onChange={(contactColor) => set("contactColor", contactColor)}
        />
        <Field label="Page title" htmlFor="metaTitle">
          <Input id="metaTitle" value={values.metaTitle} onChange={(event) => set("metaTitle", event.target.value)} />
        </Field>
        <Field label="Page description" htmlFor="metaDescription">
          <Textarea id="metaDescription" value={values.metaDescription} onChange={(event) => set("metaDescription", event.target.value)} />
        </Field>
      </Section>

      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-border pt-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ColorField({
  id,
  label,
  hint,
  value,
  fallback,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="flex gap-2">
        <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
        <input
          aria-label={label}
          type="color"
          className="size-11 rounded-lg border border-input bg-white"
          value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : fallback}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </Field>
  );
}

function Repeater<T extends Record<string, string>>({
  title,
  rows,
  onChange,
  blank,
  fields,
}: {
  title: string;
  rows: T[];
  onChange: (rows: T[]) => void;
  blank: T;
  fields: { key: keyof T & string; label: string }[];
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">{title}</legend>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          {fields.map((field) => (
            <Input
              key={field.key}
              aria-label={field.label}
              placeholder={field.label}
              value={row[field.key]}
              onChange={(event) => {
                const next = rows.slice();
                next[index] = { ...row, [field.key]: event.target.value };
                onChange(next);
              }}
            />
          ))}
          <Button type="button" variant="outline" onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}>
            Remove
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...rows, blank])}>
        Add
      </Button>
    </fieldset>
  );
}
