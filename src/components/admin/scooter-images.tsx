"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addScooterImage,
  deleteScooterImage,
  updateScooterImage,
} from "@/features/scooters/actions";
import { ImagePicker } from "@/components/admin/image-picker";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminScooter } from "@/features/admin/queries";

export function ScooterImages({ scooter }: { scooter: AdminScooter }) {
  const router = useRouter();
  const [path, setPath] = useState<string | null>(null);
  const [alt, setAlt] = useState(scooter.name);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="mt-10 grid gap-4">
      <h2 className="text-lg font-semibold">Photographs</h2>
      <ul className="grid gap-4">
        {scooter.images.map((image) => (
          <ImageRow key={image.id} image={image} />
        ))}
      </ul>
      {scooter.images.length === 0 ? (
        <p className="text-sm text-muted-foreground">No photographs yet.</p>
      ) : null}
      <ImagePicker folder="scooters" label="Upload a photograph" value={path} onChange={setPath} />
      <label className="grid gap-1.5 text-sm font-medium">
        Alt text
        <Input value={alt} onChange={(event) => setAlt(event.target.value)} />
      </label>
      {message ? <p className="text-sm text-destructive">{message}</p> : null}
      <Button
        type="button"
        disabled={!path || pending}
        onClick={() => {
          if (!path) return;
          setMessage(null);
          startTransition(async () => {
            const result = await addScooterImage(scooter.id, path, alt);
            if (!result.ok) {
              setMessage(result.message);
              return;
            }
            setPath(null);
            router.refresh();
          });
        }}
      >
        {pending ? "Saving…" : "Add photograph"}
      </Button>
    </section>
  );
}

function ImageRow({ image }: { image: AdminScooter["images"][number] }) {
  const router = useRouter();
  const [alt, setAlt] = useState(image.alt);
  const [order, setOrder] = useState(String(image.displayOrder));
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <li className="grid gap-3 rounded-lg border border-border bg-white p-3 sm:grid-cols-[96px_1fr]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
        {image.url ? (
          <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
        ) : null}
      </div>
      <div className="grid gap-2">
        <Input aria-label="Alt text" value={alt} onChange={(event) => setAlt(event.target.value)} />
        <Input
          aria-label="Display order"
          type="number"
          value={order}
          onChange={(event) => setOrder(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const result = await updateScooterImage(image.id, alt, Number(order));
                setMessage(result.ok ? null : result.message);
                if (result.ok) router.refresh();
              });
            }}
          >
            Update
          </Button>
          <ConfirmButton
            label="Delete"
            title="Delete this photograph?"
            description="It will be removed from the website."
            confirmLabel="Delete"
            destructive
            action={() => deleteScooterImage(image.id)}
          />
        </div>
        {message ? <p className="text-sm text-destructive">{message}</p> : null}
      </div>
    </li>
  );
}
