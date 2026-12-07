import Link from "next/link";
import { Check, Clock, MapPin } from "lucide-react";
import { ContactActions } from "@/components/public/contact-actions";
import type { Showroom } from "@/features/catalogue/public";

export function ShowroomHero({ showroom }: { showroom: Showroom }) {
  const place = [showroom.profile.town, showroom.profile.state].filter(Boolean).join(", ");
  const hours = showroom.openingHours[0];
  const eyebrow = [showroom.profile.category, place].filter(Boolean).join(" · ");

  return (
    <section className="border-b border-border bg-secondary/45">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div className="max-w-3xl">
          {eyebrow ? <p className="text-sm font-semibold tracking-wide text-primary">{eyebrow}</p> : null}
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl md:text-6xl">
            {showroom.tagline || showroom.name}
          </h1>
          {showroom.profile.philosophy ? (
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{showroom.profile.philosophy}</p>
          ) : null}
          <ContactActions showroom={showroom} className="mt-7" />
        </div>
        <aside className="max-w-sm border-l-2 border-primary pl-5 lg:w-72">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Visit us</p>
          <p className="mt-2 text-lg font-semibold tracking-tight">{showroom.name}</p>
          {showroom.address ? (
            <p className="mt-2 flex gap-2 text-sm leading-6 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>{showroom.address}</span>
            </p>
          ) : null}
          {hours ? (
            <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>
                {hours.label}, {hours.hours}
              </span>
            </p>
          ) : null}
          {showroom.mapsUrl ? (
            <a
              className="mt-3 inline-flex h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
              href={showroom.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps
            </a>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

export function AboutSection({ showroom, page }: { showroom: Showroom; page?: boolean }) {
  const { profile } = showroom;
  if (profile.about.length === 0 && !profile.mission) {
    return page ? <Section title="About us" page><Empty /></Section> : null;
  }
  return (
    <Section title="About us" page={page}>
      <div className="max-w-2xl space-y-4 text-base leading-7">
        {profile.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {profile.mission ? <p>{profile.mission}</p> : null}
      </div>
    </Section>
  );
}

export function HighlightsSection({ showroom }: { showroom: Showroom }) {
  if (showroom.profile.highlights.length === 0) return null;
  return (
    <section className="border-b border-border bg-white" aria-label="Showroom">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h2 className="text-lg font-semibold tracking-tight">At the showroom</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {showroom.profile.highlights.map((item) => (
            <li key={item} className="flex gap-3 rounded-xl border border-border bg-secondary/60 px-4 py-3 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ServicesSection({ showroom, page }: { showroom: Showroom; page?: boolean }) {
  if (showroom.profile.services.length === 0) {
    return page ? <Section title="Products and services" page><Empty /></Section> : null;
  }
  return (
    <Section title="Products and services" page={page}>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        {showroom.profile.services.map((item) => (
          <li key={item} className="rounded-xl border border-border bg-white px-4 py-3">
            {item}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function WarrantySection({ showroom, page }: { showroom: Showroom; page?: boolean }) {
  const { warranties, warrantyNote } = showroom.profile;
  if (warranties.length === 0 && !warrantyNote) {
    return page ? <Section title="Warranty" page><Empty /></Section> : null;
  }
  return (
    <Section title="Warranty" page={page}>
      {warranties.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
        <table className="w-full table-fixed text-sm">
          <caption className="sr-only">Warranty by component</caption>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="px-4 py-3 font-medium" scope="col">
                Component
              </th>
              <th className="px-4 py-3 font-medium" scope="col">
                Warranty
              </th>
            </tr>
          </thead>
          <tbody>
            {warranties.map((row) => (
              <tr key={row.component} className="border-b border-border">
                <th className="px-4 py-3 text-left align-top font-normal break-words" scope="row">
                  {row.component}
                </th>
                <td className="px-4 py-3 align-top break-words">{row.period}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      ) : null}
      {warrantyNote ? <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{warrantyNote}</p> : null}
      <p className="mt-4 text-sm">
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/terms">
          Warranty terms
        </Link>
      </p>
    </Section>
  );
}

export function AfterSalesSection({ showroom, page }: { showroom: Showroom; page?: boolean }) {
  if (showroom.profile.afterSales.length === 0) {
    return page ? <Section title="Free service and after-sales support" page><Empty /></Section> : null;
  }
  return (
    <Section title="Free service and after-sales support" page={page}>
      <ul className="max-w-2xl space-y-2 text-sm leading-6">
        {showroom.profile.afterSales.map((item) => (
          <li key={item} className="rounded-xl border border-border bg-white px-4 py-3">
            {item}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function FinanceSection({ showroom, page }: { showroom: Showroom; page?: boolean }) {
  const { finance, financeNote } = showroom.profile;
  if (finance.length === 0 && !financeNote) {
    return page ? <Section title="Finance facilities" page><Empty /></Section> : null;
  }
  return (
    <Section title="Finance facilities" page={page}>
      {finance.length > 0 ? (
        <ul className="max-w-2xl space-y-2 text-sm leading-6">
          {finance.map((item) => (
            <li key={item} className="rounded-xl border border-border bg-white px-4 py-3">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      {financeNote ? <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{financeNote}</p> : null}
      {page ? (
        <p className="mt-4 text-sm">
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/terms">
            Finance terms
          </Link>
        </p>
      ) : null}
    </Section>
  );
}

function Section({
  title,
  page,
  children,
}: {
  title: string;
  page?: boolean;
  children: React.ReactNode;
}) {
  if (page) return <section>{children}</section>;
  return (
    <section className="mt-10 border-t border-border pt-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Empty() {
  return <p className="mt-3 text-sm text-muted-foreground">These details have not been added yet.</p>;
}
