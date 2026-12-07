"use client";

import { useState, useTransition } from "react";
import { saveBattery } from "@/features/batteries/actions";
import { Field, FormError, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { batterySchema, firstIssue, type BatteryInput } from "@/lib/schemas";

const empty: BatteryInput = {
  brand: "",
  name: "",
  chemistry: "",
  voltage: 48,
  capacityAh: 30,
  warranty: "",
  status: "active",
};

export function BatteryForm({
  id,
  initial,
  chemistries,
}: {
  id?: string;
  initial?: BatteryInput;
  chemistries: string[];
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<BatteryInput>(initial ?? empty);

  function update<K extends keyof BatteryInput>(key: K, value: BatteryInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = batterySchema.safeParse({
          ...values,
          voltage: Number(values.voltage),
          capacityAh: Number(values.capacityAh),
        });
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveBattery(id ?? null, parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      }}
    >
      <FormError message={message} />
      <Field label="Brand" htmlFor="brand">
        <Input id="brand" value={values.brand} onChange={(event) => update("brand", event.target.value)} />
      </Field>
      <Field label="Name" htmlFor="name">
        <Input id="name" value={values.name} onChange={(event) => update("name", event.target.value)} />
      </Field>
      <Field label="Type" htmlFor="chemistry" hint="For example LFP, NMC, or lead acid. This is not a fixed list.">
        <Input
          id="chemistry"
          list="battery-types"
          value={values.chemistry}
          onChange={(event) => update("chemistry", event.target.value)}
        />
        <datalist id="battery-types">
          {chemistries.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Voltage" htmlFor="voltage">
          <Input id="voltage" type="number" step="0.1" value={values.voltage} onChange={(event) => update("voltage", Number(event.target.value))} />
        </Field>
        <Field label="Capacity (Ah)" htmlFor="capacity">
          <Input id="capacity" type="number" step="0.1" value={values.capacityAh} onChange={(event) => update("capacityAh", Number(event.target.value))} />
        </Field>
      </div>
      <Field label="Warranty" htmlFor="warranty">
        <Input id="warranty" value={values.warranty} onChange={(event) => update("warranty", event.target.value)} />
      </Field>
      <Field label="Status" htmlFor="status">
        <select id="status" className={selectClass} value={values.status} onChange={(event) => update("status", event.target.value as BatteryInput["status"])}>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save battery"}</Button>
    </form>
  );
}
