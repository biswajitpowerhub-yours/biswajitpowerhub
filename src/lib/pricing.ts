export type DiscountType = "fixed" | "percentage";
export type OfferScope = "global" | "models" | "variants";

/** An offer that may apply to a selling price. Discounts are never stacked. */
export type PriceOffer = {
  id: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  scope: OfferScope;
  startsAt: string | null;
  endsAt: string | null;
  isEnabled: boolean;
  scooterIds: string[];
  variantIds: string[];
};

export type PriceQuote = {
  original: number;
  discounted: number;
  savings: number;
  offerName: string | null;
  offerId: string | null;
};

export function isWithinSchedule(
  startsAt: string | null,
  endsAt: string | null,
  now: Date,
): boolean {
  if (startsAt) {
    const start = new Date(startsAt).getTime();
    if (Number.isNaN(start) || start > now.getTime()) return false;
  }
  if (endsAt) {
    const end = new Date(endsAt).getTime();
    if (Number.isNaN(end) || end <= now.getTime()) return false;
  }
  return true;
}

export function isOfferActive(
  offer: Pick<PriceOffer, "isEnabled" | "startsAt" | "endsAt">,
  now: Date,
): boolean {
  return offer.isEnabled && isWithinSchedule(offer.startsAt, offer.endsAt, now);
}

function appliesTo(
  offer: PriceOffer,
  scooterId: string,
  variantId: string,
): boolean {
  if (offer.scope === "global") return true;
  if (offer.scope === "models") return offer.scooterIds.includes(scooterId);
  return offer.variantIds.includes(variantId);
}

/** Savings in paise. Percentage discounts round to the nearest rupee. */
function savingsPaise(pricePaise: number, offer: PriceOffer): number {
  if (pricePaise <= 0 || offer.discountValue <= 0) return 0;
  if (offer.discountType === "percentage") {
    const percent = Math.min(offer.discountValue, 100);
    const rawPaise = (pricePaise * percent) / 100;
    return Math.min(pricePaise, Math.round(rawPaise / 100) * 100);
  }
  const fixedPaise = Math.round(offer.discountValue * 100);
  return Math.min(pricePaise, Math.max(0, fixedPaise));
}

/**
 * The only place discounts are calculated.
 * When several offers match, the single largest saving is used.
 */
export function quotePrice(
  sellingPrice: number,
  offers: PriceOffer[],
  scooterId: string,
  variantId: string,
  now = new Date(),
): PriceQuote {
  const pricePaise = Math.max(0, Math.round(sellingPrice * 100));
  const applicable = offers
    .filter(
      (offer) =>
        isOfferActive(offer, now) && appliesTo(offer, scooterId, variantId),
    )
    .sort((a, b) => a.id.localeCompare(b.id));

  let bestSavings = 0;
  let best: PriceOffer | null = null;
  for (const offer of applicable) {
    const savings = savingsPaise(pricePaise, offer);
    if (savings > bestSavings) {
      bestSavings = savings;
      best = offer;
    }
  }

  return {
    original: pricePaise / 100,
    discounted: (pricePaise - bestSavings) / 100,
    savings: bestSavings / 100,
    offerName: best?.name ?? null,
    offerId: best?.id ?? null,
  };
}

export function lowestQuote(quotes: PriceQuote[]): PriceQuote | null {
  let best: PriceQuote | null = null;
  for (const quote of quotes) {
    if (!best || quote.discounted < best.discounted) best = quote;
  }
  return best;
}
