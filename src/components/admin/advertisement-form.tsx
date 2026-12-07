"use client";

import { useState, useTransition } from "react";
import { saveAdvertisement } from "@/features/advertisements/actions";
import { ImagePicker } from "@/components/admin/image-picker";
import { Field, FormError } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toDateTimeLocal } from "@/lib/format";
import { advertisementSchema, firstIssue, type AdvertisementInput } from "@/lib/schemas";

type AdFields = {
  title: string;
  linkUrl: string;
  desktopPath: string | null;
  mobilePath: string | null;
  displayOrder: number;
  startsAt: string;
  endsAt: string;
  isEnabled: boolean;
};

export function AdvertisementForm({
  id,
  initial,
}: {
  id?: string;
  initial?: AdvertisementInput;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<AdFields>({
    title: initial?.title ?? "",
    linkUrl: initial?.linkUrl ?? "",
    desktopPath: initial?.desktopPath ?? null,
    mobilePath: initial?.mobilePath ?? null,
    displayOrder: initial?.displayOrder ?? 0,
    startsAt: toDateTimeLocal(initial?.startsAt ?? null),
    endsAt: toDateTimeLocal(initial?.endsAt ?? null),
    isEnabled: initial?.isEnabled ?? true,
  });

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
        const parsed = advertisementSchema.safeParse({
          ...values,
          displayOrder: Number(values.displayOrder),
          startsAt: localToIso(values.startsAt),
          endsAt: localToIso(values.endsAt),
        });
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveAdvertisement(id ?? null, parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      }}
    >
      <FormError message={message} />
      <Field label="Title" htmlFor="title" hint="Used as the image description.">
        <Input id="title" value={values.title} onChange={(event) => setValues({ ...values, title: event.target.value })} />
      </Field>
      <Field label="Link" htmlFor="link" hint="Optional. Leave blank if the banner should not be clickable.">
        <Input id="link" value={values.linkUrl} onChange={(event) => setValues({ ...values, linkUrl: event.target.value })} placeholder="https://" />
      </Field>
      <ImagePicker folder="ads" label="Mobile image" value={values.mobilePath} onChange={(mobilePath) => setValues({ ...values, mobilePath })} />
      <ImagePicker folder="ads" label="Desktop image" value={values.desktopPath} onChange={(desktopPath) => setValues({ ...values, desktopPath })} />
      <Field label="Display order" htmlFor="order">
        <Input id="order" type="number" value={values.displayOrder} onChange={(event) => setValues({ ...values, displayOrder: Number(event.target.value) })} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Starts" htmlFor="starts">
          <Input id="starts" type="datetime-local" value={values.startsAt} onChange={(event) => setValues({ ...values, startsAt: event.target.value })} />
        </Field>
        <Field label="Ends" htmlFor="ends">
          <Input id="ends" type="datetime-local" value={values.endsAt} onChange={(event) => setValues({ ...values, endsAt: event.target.value })} />
        </Field>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" className="size-4 accent-primary" checked={values.isEnabled} onChange={(event) => setValues({ ...values, isEnabled: event.target.checked })} />
        Enabled
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save advertisement"}</Button>
    </form>
  );
}
