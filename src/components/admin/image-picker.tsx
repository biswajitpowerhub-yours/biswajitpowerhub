"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, imageExtension, mediaUrl } from "@/lib/media";

export function ImagePicker({
  folder,
  label,
  value,
  onChange,
}: {
  folder: "scooters" | "ads" | "branding";
  label: string;
  value: string | null;
  onChange: (path: string | null) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const preview = value ? mediaUrl(value) : null;

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
      setError("Use a JPEG, PNG, or WebP image under 5 MB.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const supabase = createBrowserSupabase();
      const path = `${folder}/${crypto.randomUUID()}.${imageExtension(file)}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (uploadError) throw new Error(uploadError.message);
      onChange(path);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload the image.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {preview ? (
        <div className="relative aspect-[4/3] max-w-xs overflow-hidden rounded-lg border border-border bg-muted">
          <Image src={preview} alt="" fill sizes="320px" className="object-cover" />
        </div>
      ) : null}
      <Input
        type="file"
        accept={IMAGE_TYPES.join(",")}
        disabled={pending}
        onChange={(event) => void onFile(event.target.files?.[0])}
      />
      {value ? (
        <Button type="button" variant="outline" onClick={() => onChange(null)}>
          Remove image
        </Button>
      ) : null}
      {pending ? <p className="text-sm text-muted-foreground">Uploading…</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
