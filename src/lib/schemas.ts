import { z } from "zod";
import { hasReadableContrastOnWhite } from "@/lib/format";

export type ActionResult = { ok: true } | { ok: false; message: string };

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

const emptyToNull = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value.length === 0 ? null : value));

export const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), {
    message: "Enter a valid http or https link.",
  })
  .transform((value) => (value.length === 0 ? null : value));

export const storagePathSchema = z
  .string()
  .trim()
  .regex(
    /^(scooters|ads|branding)\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|avif)$/i,
    "Upload a JPEG, PNG, or WebP image.",
  );

export const specSchema = z.object({
  label: z.string().trim().min(1, "Enter a specification label.").max(80),
  value: z.string().trim().min(1, "Enter a specification value.").max(200),
});

export const scooterSchema = z.object({
  name: z.string().trim().min(1, "Enter the model name.").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Enter an address.")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens.",
    ),
  description: z.string().trim().max(5000),
  status: z.enum(["draft", "published", "archived"]),
  displayOrder: z.number().int().min(0).max(9999),
  specifications: z.array(specSchema).max(40),
  colours: z.array(z.string().trim().min(1).max(40)).max(20),
});

export const batterySchema = z.object({
  brand: z.string().trim().min(1, "Enter the battery brand.").max(80),
  name: z.string().trim().min(1, "Enter the battery name.").max(120),
  chemistry: z.string().trim().min(1, "Enter the battery type.").max(80),
  voltage: z.number().positive("Enter the voltage.").max(1000),
  capacityAh: z.number().positive("Enter the capacity.").max(10000),
  warranty: z.string().trim().max(200),
  status: z.enum(["active", "archived"]),
});

export const variantSchema = z.object({
  scooterId: z.uuid("Select a Scooty model."),
  batteryId: z.uuid("Select a battery."),
  sellingPrice: z.number().min(0, "Enter a price.").max(10_000_000),
  rangeKm: z.number().min(0).max(2000).nullable(),
  chargingTime: z.string().trim().max(80),
  availability: z.enum(["in_stock", "limited", "out_of_stock", "on_order"]),
  displayOrder: z.number().int().min(0).max(9999),
  status: z.enum(["active", "archived"]),
});

export const offerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter an offer name.").max(120),
    discountType: z.enum(["fixed", "percentage"]),
    discountValue: z.number().positive("Enter a discount greater than zero."),
    scope: z.enum(["global", "models", "variants"]),
    scooterIds: z.array(z.uuid()).max(200),
    variantIds: z.array(z.uuid()).max(500),
    startsAt: z.iso.datetime().nullable(),
    endsAt: z.iso.datetime().nullable(),
    isEnabled: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.discountType === "percentage" && value.discountValue > 100) {
      ctx.addIssue({
        code: "custom",
        message: "A percentage discount cannot exceed 100.",
        path: ["discountValue"],
      });
    }
    if (value.discountType === "fixed" && value.discountValue > 10_000_000) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a smaller discount.",
        path: ["discountValue"],
      });
    }
    if (value.scope === "models" && value.scooterIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Select at least one model.",
        path: ["scooterIds"],
      });
    }
    if (value.scope === "variants" && value.variantIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Select at least one variant.",
        path: ["variantIds"],
      });
    }
    if (
      value.startsAt &&
      value.endsAt &&
      new Date(value.endsAt).getTime() <= new Date(value.startsAt).getTime()
    ) {
      ctx.addIssue({
        code: "custom",
        message: "The end must be after the start.",
        path: ["endsAt"],
      });
    }
  });

export const advertisementSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(140),
    linkUrl: optionalUrl,
    desktopPath: storagePathSchema.nullable(),
    mobilePath: storagePathSchema.nullable(),
    displayOrder: z.number().int().min(0).max(9999),
    startsAt: z.iso.datetime().nullable(),
    endsAt: z.iso.datetime().nullable(),
    isEnabled: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (!value.desktopPath && !value.mobilePath) {
      ctx.addIssue({
        code: "custom",
        message: "Upload a mobile image, a desktop image, or both.",
        path: ["mobilePath"],
      });
    }
    if (
      value.startsAt &&
      value.endsAt &&
      new Date(value.endsAt).getTime() <= new Date(value.startsAt).getTime()
    ) {
      ctx.addIssue({
        code: "custom",
        message: "The end must be after the start.",
        path: ["endsAt"],
      });
    }
  });

const phoneSchema = z.object({
  label: z.string().trim().min(1, "Enter a label.").max(40),
  number: z.string().trim().min(5, "Enter a phone number.").max(30),
});

const hoursSchema = z.object({
  label: z.string().trim().min(1, "Enter the days.").max(40),
  hours: z.string().trim().min(1, "Enter the hours.").max(40),
});

const socialSchema = z.object({
  platform: z.string().trim().min(1, "Enter the network.").max(40),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((value) => /^https?:\/\/\S+$/.test(value), {
      message: "Enter a valid social link.",
    }),
});

const hexColor = (example: string) =>
  z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, `Enter a colour such as ${example}.`)
    .refine(hasReadableContrastOnWhite, "Choose a darker colour so white text stays readable.");

const textLines = (max: number, count: number) =>
  z
    .array(z.string().trim().max(max))
    .max(count)
    .transform((items) => items.filter(Boolean));

export const profileSchema = z.object({
  shortName: z.string().trim().max(20),
  philosophy: z.string().trim().max(200),
  category: z.string().trim().max(160),
  businessType: z.string().trim().max(160),
  website: optionalUrl,
  languages: textLines(40, 8),
  area: z.string().trim().max(160),
  town: z.string().trim().max(80),
  landmark: z.string().trim().max(160),
  district: z.string().trim().max(80),
  state: z.string().trim().max(80),
  pinCode: z.string().trim().max(12),
  country: z.string().trim().max(80),
  about: textLines(800, 6),
  mission: z.string().trim().max(400),
  services: textLines(240, 20),
  warranties: z
    .array(
      z.object({
        component: z.string().trim().min(1, "Enter the component.").max(80),
        period: z.string().trim().min(1, "Enter the warranty period.").max(40),
      }),
    )
    .max(12),
  warrantyNote: z.string().trim().max(300),
  afterSales: textLines(240, 16),
  finance: textLines(240, 12),
  financeNote: z.string().trim().max(300),
  highlights: textLines(120, 12),
  termsNote: z.string().trim().max(300),
  secondaryColor: hexColor("#B42318"),
  contactColor: hexColor("#0C7C8C"),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Enter the showroom name.").max(120),
  tagline: z.string().trim().max(140),
  subtitle: z.string().trim().max(200),
  logoPath: storagePathSchema.nullable(),
  phones: z.array(phoneSchema).max(6),
  whatsapp: emptyToNull(30),
  address: emptyToNull(500),
  mapsUrl: optionalUrl,
  mapsEmbedUrl: optionalUrl,
  openingHours: z.array(hoursSchema).max(7),
  socialLinks: z.array(socialSchema).max(8),
  metaTitle: emptyToNull(140),
  metaDescription: emptyToNull(300),
  accentColor: hexColor("#0C7C8C"),
  profile: profileSchema,
});

export type ScooterInput = z.infer<typeof scooterSchema>;
export type BatteryInput = z.infer<typeof batterySchema>;
export type VariantInput = z.infer<typeof variantSchema>;
export type OfferInput = z.infer<typeof offerSchema>;
export type AdvertisementInput = z.infer<typeof advertisementSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
