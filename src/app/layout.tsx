import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { emptyShowroom, getPublicShowroom } from "@/features/catalogue/public";
import { BRAND_BLUE, BRAND_RED, CONTACT_GREEN, themeColor } from "@/features/showroom/content";
import { getSiteUrl } from "@/lib/format";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  let showroom = emptyShowroom();
  try {
    showroom = await getPublicShowroom();
  } catch {
    showroom = emptyShowroom();
  }
  const title = showroom.metaTitle || showroom.name;
  const description = showroom.metaDescription || undefined;
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: title,
      template: `%s · ${showroom.name}`,
    },
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  let accent = BRAND_BLUE;
  let contact = CONTACT_GREEN;
  let brand = BRAND_RED;
  try {
    const showroom = await getPublicShowroom();
    accent = themeColor(showroom.accentColor, BRAND_BLUE);
    contact = themeColor(showroom.profile.contactColor, CONTACT_GREEN);
    brand = themeColor(showroom.profile.secondaryColor, BRAND_RED);
  } catch {
    accent = BRAND_BLUE;
    contact = CONTACT_GREEN;
    brand = BRAND_RED;
  }

  return (
    <html
      lang="en"
      className="h-full antialiased"
      style={
        {
          "--primary": accent,
          "--ring": accent,
          "--contact": contact,
          "--brand-red": brand,
        } as CSSProperties
      }
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#content"
          className="absolute left-4 top-4 z-50 -translate-y-24 bg-white px-3 py-2 text-sm focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
