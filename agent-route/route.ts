// Best route for a swap on Robinhood Chain across nine routers. Free, no key. Nothing is signed or sent.
// Run: TOKEN_OUT=0x... npx tsx route.ts   (input is USDG; set TOKEN_IN, AMOUNT_IN, DECIMALS_IN to change it)
const API = "https://trnch.fun/api/bot/v1";
const tokenOut = process.env.TOKEN_OUT ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(tokenOut)) {
  console.error("Set TOKEN_OUT to the address of the token to buy.");
  process.exit(1);
}
const body = {
  tokenIn: process.env.TOKEN_IN ?? "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168", // USDG, 6 decimals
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
