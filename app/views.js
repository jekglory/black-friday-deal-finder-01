// Renderers: one deal card for the board, and the full page for one deal.
// All text that comes from the data is escaped before it reaches the page,
// so a title with an & or a quote can never break the markup.

import { discountPct, formatChecked, formatMoney, formatPct, formatPrice, formatWas, savedAmount, verdict } from "./verdict.js";

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function storeLink(deal) {
  return (
    '<a class="store-link" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">' +
    "View at " + escapeHtml(deal.store) + " &rarr;</a>"
  );
}

function alsoAtLine(deal) {
  if (!deal.alsoAt) return "";
  const other = deal.alsoAt;
  const pct = Math.round(((other.was - other.price) / other.was) * 100);
  const cheaper = other.price < deal.price ? "cheaper there" : other.price > deal.price ? "cheaper here" : "same price";
  return (
    '<p class="also-at">Also at <a href="' + escapeHtml(other.url) + '" target="_blank" rel="noopener">' +
    escapeHtml(other.store) + "</a> — " + formatMoney(other.price) + " (" + pct + "% off), " + cheaper + ".</p>"
  );
}

function metaLine(deal) {
  return (
    '<p class="meta">Checked ' + escapeHtml(formatChecked(deal.checked)) +
    " &middot; Source: " + escapeHtml(deal.source) + "</p>"
  );
}

export function dealCard(deal) {
  const v = verdict(deal);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="verdict ' + v.cls + '">' + v.label + "</span>" +
    '<span class="pct">' + formatPct(deal) + "</span></div>" +
    '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.title) + "</a></h3>" +
    '<p class="store-line"><span class="store">' + escapeHtml(deal.store) + "</span> &middot; " +
    escapeHtml(deal.category) + "</p>" +
    '<p class="prices"><span class="price">' + formatPrice(deal) + '</span> <s class="was">' +
    formatWas(deal) + "</s></p>" +
    '<p class="saved">You save ' + formatMoney(savedAmount(deal)) + (deal.per ? " a month" : "") + "</p>" +
    '<p class="why">' + escapeHtml(deal.why) + "</p>" +
    alsoAtLine(deal) +
    metaLine(deal) +
    storeLink(deal) +
    "</article>"
  );
}

export function renderList(list, total) {
  if (list.length === 0) {
    return (
      '<div class="empty"><h2>No deals match those filters</h2>' +
      "<p>Try a wider category, a lower minimum discount, or clear the search box.</p>" +
      '<p><button type="button" id="clear-filters">Clear all filters</button></p></div>'
    );
  }
  const cards = list.map(dealCard).join("");
  return (
    '<p class="count" role="status">Showing ' + list.length + " of " + total + " checked deals</p>" +
    '<div class="grid">' + cards + "</div>"
  );
}

export function renderDetail(deal) {
  const v = verdict(deal);
  const pct = Math.round(discountPct(deal) * 100);
  const compare = deal.alsoAt
    ? "<h2>Same product, another store</h2>" +
      '<table class="compare"><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Off</th></tr></thead><tbody>' +
      "<tr><td>" + escapeHtml(deal.store) + "</td><td>" + formatPrice(deal) + "</td><td>" + formatWas(deal) + "</td><td>" + pct + "%</td></tr>" +
      "<tr><td>" + escapeHtml(deal.alsoAt.store) + "</td><td>" + formatMoney(deal.alsoAt.price) + "</td><td>" + formatMoney(deal.alsoAt.was) + "</td><td>" +
      Math.round(((deal.alsoAt.was - deal.alsoAt.price) / deal.alsoAt.was) * 100) + "%</td></tr>" +
      "</tbody></table>" +
      "<p>" + (deal.alsoAt.price < deal.price
        ? "The other store is cheaper by " + formatMoney(deal.price - deal.alsoAt.price) + "."
        : deal.alsoAt.price > deal.price
          ? "This store is cheaper by " + formatMoney(deal.alsoAt.price - deal.price) + "."
          : "Both stores charge the same price — pick whichever ships faster.") + "</p>"
    : "";
  return (
    '<p><a class="back" href="#/">&larr; Back to all deals</a></p>' +
    '<article class="detail">' +
    '<div class="card-top"><span class="verdict ' + v.cls + '">' + v.label + "</span>" +
    '<span class="pct">' + formatPct(deal) + "</span></div>" +
    "<h2>" + escapeHtml(deal.title) + "</h2>" +
    '<p class="store-line"><span class="store">' + escapeHtml(deal.store) + "</span> &middot; " +
    escapeHtml(deal.category) + "</p>" +
    '<p class="prices big"><span class="price">' + formatPrice(deal) + '</span> <s class="was">' +
    formatWas(deal) + "</s></p>" +
    '<p class="saved">You save ' + formatMoney(savedAmount(deal)) + " (" + pct + "% off the usual price)" +
    (deal.per ? " a month" : "") + ".</p>" +
    "<h2>Is it really a deal?</h2>" +
    '<p class="why big">' + escapeHtml(deal.why) + "</p>" +
    "<p>Verdict rule: a NEW LOW is a price the source called the lowest yet; " +
    "otherwise 50%+ off is a DEEP CUT, 30%+ a REAL DEAL, 20%+ a STRONG DEAL, " +
    "10%+ a MODEST DEAL, and under 10% a ROUTINE SALE. The discount is always " +
    "computed from the two prices shown, never typed in.</p>" +
    compare +
    "<h2>Where the price was read</h2>" +
    metaLine(deal) +
    "<p>Prices move during Black Friday week — the store's page is the final word.</p>" +
    storeLink(deal) +
    "</article>"
  );
}
