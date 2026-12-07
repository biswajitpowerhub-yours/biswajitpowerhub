import { formatInr } from "@/lib/format";
import type { PriceQuote } from "@/lib/pricing";

export function Price({
  quote,
  prominent = false,
  starting = false,
}: {
  quote: PriceQuote;
  prominent?: boolean;
  starting?: boolean;
}) {
  return (
    <div>
      {starting ? <p className="text-sm text-muted-foreground">Starting at</p> : null}
      <p className={prominent ? "text-2xl font-semibold tracking-tight text-primary" : "text-lg font-semibold tracking-tight text-primary"}>
        {formatInr(quote.discounted)}
      </p>
      {quote.savings > 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="line-through">{formatInr(quote.original)}</span>
          <span className="ml-2 text-primary">Save {formatInr(quote.savings)}</span>
        </p>
      ) : null}
    </div>
  );
}
