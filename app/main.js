// Boot, routing and filters. The board is a single page: `#/` lists the
// deals, `#/deal/<id>` shows one deal in full. Search and every filter run
// in the browser over the deals in deals.js — nothing is fetched, so the
// site works offline from its own files.

import { deals } from "./deals.js";
import { discountPct, isRealDeal, savedAmount, verdict } from "./verdict.js";
import { renderDetail, renderList } from "./views.js";

const board = document.getElementById("board");
const filters = document.getElementById("filters");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store");
const minDiscountSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort");
const realOnlyBox = document.getElementById("real-only");
const statsLine = document.getElementById("stats");

const state = { q: "", category: "All", store: "All", minPct: 0, realOnly: false, sort: "verdict" };

const categories = ["All", ...new Set(deals.map((d) => d.category))].sort((a, b) =>
  a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b),
);
const stores = ["All", ...new Set(deals.map((d) => d.store))].sort((a, b) =>
  a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b),
);

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function renderStats() {
  const pcts = deals.map(discountPct);
  const deep = deals.filter((d) => discountPct(d) >= 0.5).length;
  statsLine.textContent =
    deals.length + " checked deals · " + (stores.length - 1) + " stores · " +
    deep + " at 50% off or more · median discount " + Math.round(median(pcts) * 100) + "%";
}

function buildFilters() {
  categoryRow.innerHTML = categories
    .map((c) => '<button type="button" class="chip" data-category="' + c + '">' + c + "</button>")
    .join("");
  storeSelect.innerHTML = stores.map((s) => "<option>" + s + "</option>").join("");
  markActiveChip();
}

function markActiveChip() {
  for (const chip of categoryRow.querySelectorAll(".chip")) {
    chip.classList.toggle("active", chip.dataset.category === state.category);
  }
}

const sorters = {
  verdict: (a, b) =>
    verdict(a).rank - verdict(b).rank ||
    discountPct(b) - discountPct(a) ||
    savedAmount(b) - savedAmount(a),
  pct: (a, b) => discountPct(b) - discountPct(a),
  saving: (a, b) => savedAmount(b) - savedAmount(a),
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  title: (a, b) => a.title.localeCompare(b.title),
};

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  const list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) * 100 < state.minPct) return false;
    if (state.realOnly && !isRealDeal(d)) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  return list.sort(sorters[state.sort]);
}

function render() {
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = deals.find((d) => d.id === match[1]);
    filters.hidden = true;
    board.innerHTML = deal ? renderDetail(deal) : '<div class="empty"><h2>Deal not found</h2><p><a href="#/">Back to all deals</a></p></div>';
    document.title = deal ? deal.title + " — DealVerdict" : "Deal not found — DealVerdict";
    return;
  }
  filters.hidden = false;
  document.title = "DealVerdict — Black Friday 2026 deals, checked";
  board.innerHTML = renderList(filteredDeals(), deals.length);
}

function resetFilters() {
  state.q = "";
  state.category = "All";
  state.store = "All";
  state.minPct = 0;
  state.realOnly = false;
  state.sort = "verdict";
  searchBox.value = "";
  storeSelect.value = "All";
  minDiscountSelect.value = "0";
  sortSelect.value = "verdict";
  realOnlyBox.checked = false;
  markActiveChip();
}

searchBox.addEventListener("input", () => {
  state.q = searchBox.value;
  render();
});
categoryRow.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  state.category = chip.dataset.category;
  markActiveChip();
  render();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});
minDiscountSelect.addEventListener("change", () => {
  state.minPct = Number(minDiscountSelect.value);
  render();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});
realOnlyBox.addEventListener("change", () => {
  state.realOnly = realOnlyBox.checked;
  render();
});
board.addEventListener("click", (event) => {
  if (event.target.id === "clear-filters") {
    resetFilters();
    render();
  }
});

window.addEventListener("hashchange", render);

renderStats();
buildFilters();
render();
