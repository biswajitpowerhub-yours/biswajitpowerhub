"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { saveScooter } from "@/features/scooters/actions";
import { Field, FormError, selectClass } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/format";
import { firstIssue, scooterSchema, type ScooterInput } from "@/lib/schemas";

const empty: ScooterInput = {
  name: "",
  slug: "",
  description: "",
  status: "draft",
  displayOrder: 0,
  specifications: [],
  colours: [],
};

export function ScooterForm({ id, initial }: { id?: string; initial?: ScooterInput }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [slugEdited, setSlugEdited] = useState(Boolean(id));
  const [colour, setColour] = useState("");
  const form = useForm<ScooterInput>({ defaultValues: initial ?? empty });
  const specs = useFieldArray({ control: form.control, name: "specifications" });
  const colours = useWatch({ control: form.control, name: "colours" }) ?? [];

  return (
    <form
      className="grid gap-5"
      onSubmit={form.handleSubmit((values) => {
        const parsed = scooterSchema.safeParse(values);
        if (!parsed.success) {
          setMessage(firstIssue(parsed.error));
          return;
        }
        setMessage(null);
        startTransition(async () => {
          const result = await saveScooter(id ?? null, parsed.data);
          if (result && !result.ok) setMessage(result.message);
        });
      })}
    >
      <FormError message={message} />
      <Field label="Model name" htmlFor="name">
        <Input
          id="name"
          {...form.register("name")}
          onChange={(event) => {
            form.setValue("name", event.target.value);
            if (!slugEdited) form.setValue("slug", slugify(event.target.value));
          }}
        />
      </Field>
      <Field label="Address" htmlFor="slug" hint="Used in the model page link.">
        <Input
          id="slug"
          {...form.register("slug")}
          onChange={(event) => {
            setSlugEdited(true);
            form.setValue("slug", slugify(event.target.value));
          }}
        />
      </Field>
      <Field label="Description" htmlFor="description">
        <Textarea id="description" {...form.register("description")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Status" htmlFor="status">
          <select id="status" className={selectClass} {...form.register("status")}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </Field>
        <Field label="Display order" htmlFor="displayOrder" hint="Lower numbers appear first.">
          <Input id="displayOrder" type="number" {...form.register("displayOrder", { valueAsNumber: true })} />
        </Field>
      </div>
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium">Specifications</legend>
        {specs.fields.map((field, index) => (
          <div key={field.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input aria-label="Specification label" {...form.register(`specifications.${index}.label`)} placeholder="Label" />
            <Input aria-label="Specification value" {...form.register(`specifications.${index}.value`)} placeholder="Value" />
            <Button type="button" variant="outline" onClick={() => specs.remove(index)}>
              Remove
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => specs.append({ label: "", value: "" })}>
          Add specification
        </Button>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium">Colours</legend>
        <ul className="grid gap-2">
          {colours.map((item, index) => (
            <li key={`${item}-${index}`} className="flex items-center justify-between gap-3 text-sm">
              <span>{item}</span>
              <Button
                type="button"
                variant="outline"
                onClick={() => form.setValue("colours", colours.filter((_, colourIndex) => colourIndex !== index))}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Input
            aria-label="Colour"
            value={colour}
            onChange={(event) => setColour(event.target.value)}
            placeholder="Colour name"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const next = colour.trim();
              if (!next) return;
              form.setValue("colours", [...colours, next]);
              setColour("");
            }}
          >
            Add
          </Button>
        </div>
      </fieldset>
      <p className="text-sm text-muted-foreground">
        Prices are set on each battery variant, not on the model.
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save model"}
      </Button>
    </form>
  );
}
