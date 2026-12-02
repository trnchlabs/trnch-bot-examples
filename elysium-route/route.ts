// Best route for a swap on Elysium across five routers. Free, no key. Nothing is signed or sent.
// Run: TOKEN_OUT=0x... npx tsx route.ts   (input is USDC; set TOKEN_IN, AMOUNT_IN, DECIMALS_IN to change it)
const API = "https://trnch.fun/elysium/api/bot/v1";
const tokenOut = process.env.TOKEN_OUT ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(tokenOut)) {
  console.error("Set TOKEN_OUT to the address of the token to buy.");
  process.exit(1);
}
const body = {
  tokenIn: process.env.TOKEN_IN ?? "0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65", // USDC; HYPE is the zero address
  tokenOut,
  amountIn: process.env.AMOUNT_IN ?? "5000000", // smallest unit of tokenIn
  decimalsIn: Number(process.env.DECIMALS_IN ?? 6),
  decimalsOut: Number(process.env.DECIMALS_OUT ?? 18),
  slippageBps: 100, // 100 is 1%
};
const res = await fetch(API + "/quote", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const q: any = await res.json().catch(() => null);
if (!res.ok || !q) {
  console.error("POST /quote", res.status, JSON.stringify(q));
  process.exit(1);
}
if (!q.best) {
  console.log("No route.");
  process.exit(0);
}
console.log(`Best: ${q.best.router}, amountOut ${q.best.amountOut} (fee included)`);
for (const r of q.routes ?? []) console.log(`- ${r.router}: ${r.status}${r.amountOut ? ` ${r.amountOut}` : ""}`);
