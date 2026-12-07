"use client";

import Image from "next/image";
import { useState } from "react";
import type { PublicImage } from "@/features/catalogue/public";

export function Gallery({ images, name }: { images: PublicImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  if (!current) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-border bg-muted text-sm text-muted-foreground">
        No photograph
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted">
        <Image
          src={current.url}
          alt={current.alt || name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1">
          {images.map((image, imageIndex) => (
            <button
              key={image.url}
              type="button"
              className={`relative size-16 shrink-0 overflow-hidden rounded-md border ${imageIndex === index ? "border-primary" : "border-border"}`}
              onClick={() => setIndex(imageIndex)}
              aria-label={`Show photograph ${imageIndex + 1}`}
              aria-current={imageIndex === index}
            >
              <Image src={image.url} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
