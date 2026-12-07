"use client";

import { useState } from "react";
import { ContactActions } from "@/components/public/contact-actions";
import { Price } from "@/components/public/price";
import type { PublicVariant, Showroom } from "@/features/catalogue/public";
import { AVAILABILITY_LABELS } from "@/lib/format";

export function VariantPicker({
  variants,
  showroom,
}: {
  variants: PublicVariant[];
  showroom: Showroom;
}) {
  const initial = [...variants].sort((a, b) => a.price.discounted - b.price.discounted)[0];
  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const selected = variants.find((variant) => variant.id === selectedId) ?? initial;

  if (!selected) {
    return (
      <div className="mt-6">
        <p className="text-sm text-muted-foreground">Pricing for this model has not been published.</p>
        <ContactActions showroom={showroom} className="mt-4" />
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div aria-live="polite" aria-atomic="true">
        <Price quote={selected.price} prominent />
        {selected.price.offerName ? (
          <p className="mt-2 text-sm text-primary">{selected.price.offerName}</p>
        ) : null}
      </div>
      <fieldset className="mt-6">
        <legend className="text-sm font-medium">Battery</legend>
        <div className="mt-2 border-t border-border">
          {variants.map((variant) => {
            const checked = variant.id === selected.id;
            return (
              <label
                key={variant.id}
                className={`flex min-h-11 cursor-pointer gap-3 border-b border-border px-3 py-3 ${checked ? "bg-secondary" : ""}`}
              >
                <input
                  className="mt-1 size-4 accent-primary"
                  type="radio"
                  name="battery-variant"
                  checked={checked}
                  onChange={() => setSelectedId(variant.id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {variant.battery.brand} {variant.battery.name}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {variant.battery.voltage}V · {variant.battery.capacityAh}Ah · {variant.battery.chemistry}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm font-medium">{AVAILABILITY_LABELS[variant.availability]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
        <Spec label="Range" value={selected.rangeKm === null ? "—" : `${selected.rangeKm} km`} />
        <Spec label="Charging time" value={selected.chargingTime || "—"} />
        <Spec label="Warranty" value={selected.battery.warranty || "—"} />
        <Spec label="Availability" value={AVAILABILITY_LABELS[selected.availability]} />
      </dl>
      <div className="mt-6 hidden md:block">
        <ContactActions showroom={showroom} />
      </div>
      {showroom.phones.length > 0 || showroom.whatsapp ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(18,38,44,0.08)] md:hidden">
          <ContactActions showroom={showroom} compact showDirections={false} />
        </div>
      ) : null}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{value}</dd>
    </div>
  );
}
