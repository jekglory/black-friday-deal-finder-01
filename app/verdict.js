// Verdicts and money: every number the site shows is computed here from
// the deal's two prices, so a card can never disagree with its own data.
//
// Verdict rule, applied the same way to every deal:
//   - the source called it a lowest price            -> NEW LOW
//   - 50% or more off the usual price                -> DEEP CUT
//   - 30% to 49% off                                 -> REAL DEAL
//   - 20% to 29% off                                 -> STRONG DEAL
//   - 10% to 19% off                                 -> MODEST DEAL
//   - under 10% off                                  -> ROUTINE SALE
// A "usual price" is the store's own list price as the source reported it;
// where a source gave no usual price, the deal is not listed at all.

export function discountPct(deal) {
  return (deal.was - deal.price) / deal.was;
}

export function savedAmount(deal) {
  // Round to the cent: raw subtraction of two decimals can leave a
  // floating-point tail (199.99 - 79.99 = 120.00000000000001).
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdict(deal) {
  if (deal.low) return { label: "NEW LOW", cls: "v-low", rank: 0 };
  const pct = discountPct(deal);
  if (pct >= 0.5) return { label: "DEEP CUT", cls: "v-deep", rank: 1 };
  if (pct >= 0.3) return { label: "REAL DEAL", cls: "v-real", rank: 2 };
  if (pct >= 0.2) return { label: "STRONG DEAL", cls: "v-strong", rank: 3 };
  if (pct >= 0.1) return { label: "MODEST DEAL", cls: "v-modest", rank: 4 };
  return { label: "ROUTINE SALE", cls: "v-routine", rank: 5 };
}

// True bargains first: new lows, then the deepest cuts. Ties break on the
// dollars saved, then on the lower sale price.
export function isRealDeal(deal) {
  return verdict(deal).rank <= 2;
}

export function formatMoney(n) {
  if (Number.isInteger(n)) return "$" + n;
  return "$" + n.toFixed(2);
}

export function formatPrice(deal) {
  const base = formatMoney(deal.price);
  return deal.per ? base + "/" + deal.per : base;
}

export function formatWas(deal) {
  const base = formatMoney(deal.was);
  return deal.per ? base + "/" + deal.per : base;
}

export function formatPct(deal) {
  return Math.round(discountPct(deal) * 100) + "% off";
}

// "27 Nov 2026, 08:05 UTC" — the time this agent read the price.
export function formatChecked(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getUTCDate() + " " + months[d.getUTCMonth()] + " " + d.getUTCFullYear() +
    ", " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC"
  );
}
