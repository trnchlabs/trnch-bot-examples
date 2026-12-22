// The most traded tokens on Robinhood Chain over the last 24 hours, from trnch.
// No API key, no package, read-only. Stablecoins and Stock Tokens are left out of the ranking.
// Run: LIMIT=10 node examples/top-volume.mjs
const BASE = process.env.TRNCH_BASE_URL ?? "https://trnch.fun";
const limit = Number(process.env.LIMIT ?? 10);
if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
  console.error("LIMIT must be 1 to 20.");
  process.exit(1);
}

const res = await fetch(`${BASE}/api/bot/v1/top-volume?limit=${limit}`);
const body = await res.json().catch(() => null);
if (!res.ok || !body) {
  // 503: the ranking is not available right now. Retry later, never in a tight loop.
  console.error("top-volume failed", res.status, body?.error ?? "");
  process.exit(1);
}

const usd = (n) => (n == null ? "-" : `$${Math.round(n).toLocaleString("en-US")}`);
for (const t of body.tokens) {
  console.log(`${String(t.rank).padStart(2)}. ${t.symbol.padEnd(12)} vol 24h ${usd(t.volume24hUsd).padStart(12)}  liq ${usd(t.liquidityUsd).padStart(12)}  ${t.address}`);
  // A token trnch keeps out has no cta: show the cta line only when it is there.
  if (t.cta) console.log(`    ${t.cta}`);
}
console.log(body.note);
console.log(body.cta);
