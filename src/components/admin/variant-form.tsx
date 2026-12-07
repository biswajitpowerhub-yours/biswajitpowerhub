"use client";

import { useState, useTransition } from "react";
import { saveVariant } from "@/features/variants/actions";
import { Field, FormError, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminOption } from "@/features/admin/queries";
import { firstIssue, variantSchema, type VariantInput } from "@/lib/schemas";

const empty: VariantInput = {
  scooterId: "",
  batteryId: "",
  sellingPrice: 0,
  rangeKm: null,
  chargingTime: "",
  availability: "in_stock",
  displayOrder: 0,
  status: "active",
};

export function VariantForm({
  id,
  initial,
  scooters,
  batteries,
}: {
  id?: string;
  initial?: VariantInput;
  scooters: AdminOption[];
  batteries: AdminOption[];
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<VariantInput>(initial ?? empty);

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = variantSchema.safeParse({
          ...values,
          sellingPrice: Number(values.sellingPrice),
          rangeKm: values.rangeKm === null || Number.isNaN(Number(values.rangeKm)) ? null : Number(values.rangeKm),
          displayOrder: Number(values.displayOrder),
        });
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveVariant(id ?? null, parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      }}
    >
      <FormError message={message} />
      <Field label="Scooty model" htmlFor="scooter">
        <select id="scooter" className={selectClass} value={values.scooterId} onChange={(event) => setValues({ ...values, scooterId: event.target.value })}>
          <option value="">Select a model</option>
          {scooters.map((scooter) => (
            <option key={scooter.id} value={scooter.id}>{scooter.label}</option>
          ))}
        </select>
      </Field>
      <Field label="Battery" htmlFor="battery">
        <select id="battery" className={selectClass} value={values.batteryId} onChange={(event) => setValues({ ...values, batteryId: event.target.value })}>
          <option value="">Select a battery</option>
          {batteries.map((battery) => (
            <option key={battery.id} value={battery.id}>{battery.label}</option>
          ))}
        </select>
      </Field>
      <Field label="Selling price (₹)" htmlFor="price" hint="The original price. Offers are calculated from this and do not replace it.">
        <Input id="price" type="number" min="0" step="1" value={values.sellingPrice} onChange={(event) => setValues({ ...values, sellingPrice: Number(event.target.value) })} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Range (km)" htmlFor="range">
          <Input
            id="range"
            type="number"
            min="0"
            step="0.1"
            value={values.rangeKm ?? ""}
            onChange={(event) => setValues({
              ...values,
              rangeKm: event.target.value === "" ? null : Number(event.target.value),
            })}
          />
        </Field>
        <Field label="Charging time" htmlFor="charging">
          <Input id="charging" value={values.chargingTime} onChange={(event) => setValues({ ...values, chargingTime: event.target.value })} placeholder="4 hours" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Availability" htmlFor="availability">
          <select id="availability" className={selectClass} value={values.availability} onChange={(event) => setValues({ ...values, availability: event.target.value as VariantInput["availability"] })}>
            <option value="in_stock">In stock</option>
            <option value="limited">Limited stock</option>
            <option value="out_of_stock">Out of stock</option>
            <option value="on_order">Available on order</option>
          </select>
        </Field>
        <Field label="Display order" htmlFor="order">
          <Input id="order" type="number" value={values.displayOrder} onChange={(event) => setValues({ ...values, displayOrder: Number(event.target.value) })} />
        </Field>
        <Field label="Status" htmlFor="status">
          <select id="status" className={selectClass} value={values.status} onChange={(event) => setValues({ ...values, status: event.target.value as VariantInput["status"] })}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </Field>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save variant"}</Button>
    </form>
  );
}
