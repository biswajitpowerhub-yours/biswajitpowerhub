import assert from "node:assert/strict";
import {
  quotePrice,
  type PriceOffer,
} from "./pricing.ts";

const now = new Date("2026-06-15T10:00:00.000Z");

function offer(overrides: Partial<PriceOffer> & Pick<PriceOffer, "id" | "discountType" | "discountValue" | "scope">): PriceOffer {
  return {
    name: overrides.id,
    startsAt: null,
    endsAt: null,
    isEnabled: true,
    scooterIds: [],
    variantIds: [],
    ...overrides,
  };
}

const price = quotePrice(
  54999,
  [],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(price.discounted, 54999);
assert.equal(price.savings, 0);
assert.equal(price.offerName, null);

const percent = quotePrice(
  54999,
  [offer({ id: "a", discountType: "percentage", discountValue: 10, scope: "global" })],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(percent.savings, 5500);
assert.equal(percent.discounted, 49499);
assert.equal(percent.offerName, "a");

const fixed = quotePrice(
  54999,
  [offer({ id: "b", discountType: "fixed", discountValue: 4000, scope: "global" })],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(fixed.savings, 4000);
assert.equal(fixed.discounted, 50999);

const capped = quotePrice(
  3000,
  [offer({ id: "c", discountType: "fixed", discountValue: 9000, scope: "global" })],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(capped.discounted, 0);
assert.equal(capped.savings, 3000);

const best = quotePrice(
  54999,
  [
    offer({ id: "d", discountType: "percentage", discountValue: 5, scope: "global" }),
    offer({ id: "e", discountType: "fixed", discountValue: 8000, scope: "global" }),
  ],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(best.offerId, "e");
assert.equal(best.savings, 8000);
assert.equal(best.discounted, 46999);

const ignored = quotePrice(
  10000,
  [
    offer({ id: "off", discountType: "fixed", discountValue: 1000, scope: "global", isEnabled: false }),
    offer({
      id: "future",
      discountType: "fixed",
      discountValue: 2000,
      scope: "global",
      startsAt: "2026-07-01T00:00:00.000Z",
    }),
    offer({
      id: "expired",
      discountType: "fixed",
      discountValue: 3000,
      scope: "global",
      endsAt: "2026-06-01T00:00:00.000Z",
    }),
    offer({
      id: "other-model",
      discountType: "fixed",
      discountValue: 4000,
      scope: "models",
      scooterIds: ["scooter-2"],
    }),
    offer({
      id: "other-variant",
      discountType: "fixed",
      discountValue: 5000,
      scope: "variants",
      variantIds: ["variant-9"],
    }),
  ],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(ignored.savings, 0);

const scoped = quotePrice(
  20000,
  [
    offer({
      id: "model",
      discountType: "fixed",
      discountValue: 1000,
      scope: "models",
      scooterIds: ["scooter-1"],
    }),
    offer({
      id: "variant",
      discountType: "fixed",
      discountValue: 2500,
      scope: "variants",
      variantIds: ["variant-1"],
    }),
  ],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(scoped.offerId, "variant");
assert.equal(scoped.savings, 2500);

const tie = quotePrice(
  10000,
  [
    offer({ id: "m", discountType: "fixed", discountValue: 500, scope: "global" }),
    offer({ id: "a", discountType: "fixed", discountValue: 500, scope: "global" }),
  ],
  "scooter-1",
  "variant-1",
  now,
);
assert.equal(tie.offerId, "a");

console.log("pricing tests passed");
