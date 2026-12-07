"use client";

import { useState, useTransition } from "react";
import { saveOffer } from "@/features/offers/actions";
import { Field, FormError, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminOption } from "@/features/admin/queries";
import { toDateTimeLocal } from "@/lib/format";
import { firstIssue, offerSchema, type OfferInput } from "@/lib/schemas";

type OfferFields = {
  name: string;
  discountType: OfferInput["discountType"];
  discountValue: number;
  scope: OfferInput["scope"];
  scooterIds: string[];
  variantIds: string[];
  startsAt: string;
  endsAt: string;
  isEnabled: boolean;
};

export function OfferForm({
  id,
  initial,
  scooters,
  variants,
}: {
  id?: string;
  initial?: OfferInput;
  scooters: AdminOption[];
  variants: AdminOption[];
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<OfferFields>({
    name: initial?.name ?? "",
    discountType: initial?.discountType ?? "fixed",
    discountValue: initial?.discountValue ?? 0,
    scope: initial?.scope ?? "global",
    scooterIds: initial?.scooterIds ?? [],
    variantIds: initial?.variantIds ?? [],
    startsAt: toDateTimeLocal(initial?.startsAt ?? null),
    endsAt: toDateTimeLocal(initial?.endsAt ?? null),
    isEnabled: initial?.isEnabled ?? true,
  });

  function toggle(list: string[], idValue: string) {
    return list.includes(idValue) ? list.filter((item) => item !== idValue) : [...list, idValue];
  }

  function localToIso(value: string) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = offerSchema.safeParse({
          ...values,
          discountValue: Number(values.discountValue),
          startsAt: localToIso(values.startsAt),
          endsAt: localToIso(values.endsAt),
        });
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveOffer(id ?? null, parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      }}
    >
      <FormError message={message} />
      <p className="text-sm text-muted-foreground">
        If several offers apply, customers see the single largest discount. Discounts are not combined, and the original selling price stays unchanged.
      </p>
      <Field label="Name" htmlFor="name">
        <Input id="name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Discount type" htmlFor="type">
          <select id="type" className={selectClass} value={values.discountType} onChange={(event) => setValues({ ...values, discountType: event.target.value as OfferFields["discountType"] })}>
            <option value="fixed">Fixed amount (₹)</option>
            <option value="percentage">Percentage</option>
          </select>
        </Field>
        <Field label={values.discountType === "percentage" ? "Percent off" : "Amount off (₹)"} htmlFor="value">
          <Input id="value" type="number" min="0" step="0.01" value={values.discountValue} onChange={(event) => setValues({ ...values, discountValue: Number(event.target.value) })} />
        </Field>
      </div>
      <Field label="Applies to" htmlFor="scope">
        <select id="scope" className={selectClass} value={values.scope} onChange={(event) => setValues({ ...values, scope: event.target.value as OfferFields["scope"] })}>
          <option value="global">All models</option>
          <option value="models">Selected models</option>
          <option value="variants">Selected variants</option>
        </select>
      </Field>
      {values.scope === "models" ? (
        <CheckboxList
          legend="Models"
          options={scooters}
          selected={values.scooterIds}
          onToggle={(optionId) => setValues({ ...values, scooterIds: toggle(values.scooterIds, optionId) })}
        />
      ) : null}
      {values.scope === "variants" ? (
        <CheckboxList
          legend="Variants"
          options={variants}
          selected={values.variantIds}
          onToggle={(optionId) => setValues({ ...values, variantIds: toggle(values.variantIds, optionId) })}
        />
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Starts" htmlFor="starts" hint="Leave blank to start immediately.">
          <Input id="starts" type="datetime-local" value={values.startsAt} onChange={(event) => setValues({ ...values, startsAt: event.target.value })} />
        </Field>
        <Field label="Ends" htmlFor="ends" hint="Leave blank if the offer does not expire on its own.">
          <Input id="ends" type="datetime-local" value={values.endsAt} onChange={(event) => setValues({ ...values, endsAt: event.target.value })} />
        </Field>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={values.isEnabled}
          onChange={(event) => setValues({ ...values, isEnabled: event.target.checked })}
        />
        Enabled
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save offer"}</Button>
    </form>
  );
}

function CheckboxList({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: AdminOption[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="grid max-h-64 gap-1 overflow-y-auto rounded-lg border border-border bg-white p-3">
      <legend className="px-1 text-sm font-medium">{legend}</legend>
      {options.length === 0 ? <p className="text-sm text-muted-foreground">Nothing to select yet.</p> : null}
      {options.map((option) => (
        <label key={option.id} className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={selected.includes(option.id)}
            onChange={() => onToggle(option.id)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
