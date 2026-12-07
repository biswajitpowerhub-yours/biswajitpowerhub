import { MapPin, MessageCircle, Phone } from "lucide-react";
import type { Showroom } from "@/features/catalogue/public";
import { telHref, whatsAppHref } from "@/lib/format";
import { cn } from "@/lib/utils";

const itemClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium sm:w-auto";

export function ContactActions({
  showroom,
  className,
  tone = "default",
  compact = false,
  showDirections = true,
}: {
  showroom: Showroom;
  className?: string;
  tone?: "default" | "onDark";
  compact?: boolean;
  showDirections?: boolean;
}) {
  const phone = showroom.phones[0];
  const call = phone ? telHref(phone.number) : null;
  const whatsapp = showroom.whatsapp ? whatsAppHref(showroom.whatsapp) : null;
  const directions = showDirections ? showroom.mapsUrl : null;
  if (!call && !whatsapp && !directions) return null;

  const onDark = tone === "onDark";

  return (
    <div className={cn(compact ? "flex flex-row gap-2" : "flex flex-col gap-2 sm:flex-row sm:flex-wrap", className)}>
      {call ? (
        <a className={cn(itemClass, compact && "min-w-0 flex-1 px-2", onDark ? "bg-white text-primary" : "bg-primary text-primary-foreground")} href={call}>
          <Phone className="size-4" aria-hidden />
          Call
        </a>
      ) : null}
      {whatsapp ? (
        <a
          className={cn(
            itemClass,
            compact && "min-w-0 flex-1 px-2",
            onDark ? "border border-white/70 text-white" : "border border-primary bg-white text-primary",
          )}
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
      ) : null}
      {directions ? (
        <a
          className={cn(
            itemClass,
            onDark ? "border border-white/40 text-white" : "border border-border bg-white",
          )}
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin className="size-4" aria-hidden />
          Directions
        </a>
      ) : null}
    </div>
  );
}

export function ContactIcons({ showroom }: { showroom: Showroom }) {
  const phone = showroom.phones[0];
  const call = phone ? telHref(phone.number) : null;
  const whatsapp = showroom.whatsapp ? whatsAppHref(showroom.whatsapp) : null;
  const directions = showroom.mapsUrl;
  if (!call && !whatsapp && !directions) return null;

  const iconClass = "inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-primary";

  return (
    <div className="flex">
      {call ? (
        <a className={iconClass} href={call} aria-label={phone ? `Call ${phone.number}` : "Call"}>
          <Phone className="size-5" />
        </a>
      ) : null}
      {whatsapp ? (
        <a className={iconClass} href={whatsapp} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer">
          <MessageCircle className="size-5" />
        </a>
      ) : null}
      {directions ? (
        <a className={iconClass} href={directions} aria-label="Directions" target="_blank" rel="noopener noreferrer">
          <MapPin className="size-5" />
        </a>
      ) : null}
    </div>
  );
}
