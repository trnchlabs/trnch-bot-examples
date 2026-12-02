// Token page block for an Elysium launchpad: the facts of a token plus the trnch badge, as HTML to paste.
// Free, no key. Nothing is signed or sent. /check allows 20 calls per minute per IP: cache the answer.
// Run: TOKEN=0x... LAUNCHPAD="My Launchpad" npx tsx token-page.ts
const BASE = "https://trnch.fun/elysium";
const token = process.env.TOKEN ?? "";
const launchpad = process.env.LAUNCHPAD ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(token)) {
  console.error("Set TOKEN to the token address (and LAUNCHPAD to your launchpad name).");
  process.exit(1);
}

const res = await fetch(`${BASE}/api/bot/v1/check?token=${token}`);
const c: any = await res.json().catch(() => null);
if (!res.ok || !c) {
  console.error("GET /check", res.status, JSON.stringify(c));
  process.exit(1);
}

// Facts read on chain, never a verdict. A fact not read says "not checked".
console.log(`Token ${c.token} on ${c.chain}`);
console.log(`Sell test: ${c.sellTest?.class} (${c.sellTest?.result}), sell loss ${c.sellTest?.sellLossPct ?? "n/a"}%`);
console.log(`Launch hook: ${c.launchpad?.result}${c.hookFee ? `, fee ${JSON.stringify(c.hookFee)}` : ""}`);
console.log(`Liquidity: ~$${c.liquidity?.usdEstimate ?? "n/a"}, creator launches: ${c.creator?.launches ?? "n/a"}`);
console.log(`Summary: ${c.summary}`);
if (launchpad && c.launchpad?.label && c.launchpad.label !== launchpad) {
  console.log(`Note: the launch hook is named "${c.launchpad.label}", not "${launchpad}".`);
}

// The badge: an SVG pill, with or without .svg, ?theme=light|dark. Free to display with the link to the token page.
const badge = `${BASE}/api/badge/token/${c.token}.svg?theme=dark`;
console.log("\nPaste on the token page:\n");
console.log(`<a href="${c.tokenUrl}" target="_blank" rel="noopener">\n  <img src="${badge}" alt="checked by trnch" height="28">\n</a>`);
console.log(`\nOr the full card: ${BASE}/embed/token/${c.token}`);
