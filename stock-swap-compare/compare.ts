// Price a stock token -> USDG swap across the routers and compare it with the amount you got elsewhere.
// Free, no key. Nothing is signed or sent. Useful to check the execution of a short or a swap on a thin pool.
// Run: STOCK=0x... AMOUNT=1 npx tsx compare.ts        (AMOUNT in whole tokens; optional REFERENCE_USDG = what your own route gives)
const API = "https://trnch.fun/api/bot/v1";
const USDG = "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168"; // 6 decimals
const stock = process.env.STOCK ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(stock)) {
  console.error("Set STOCK to the address of the stock token to sell (and AMOUNT in whole tokens, default 1).");
  process.exit(1);
}
const amountIn = BigInt(Math.round(Number(process.env.AMOUNT ?? 1) * 1e6)) * 10n ** 12n; // stock tokens use 18 decimals

const res = await fetch(API + "/quote", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ tokenIn: stock, tokenOut: USDG, amountIn: amountIn.toString(), decimalsIn: 18, decimalsOut: 6, slippageBps: 100 }),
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
const usdg = (raw: string) => Number(raw) / 1e6;
console.log(`Best: ${q.best.router}, ${usdg(q.best.amountOut)} USDG (fee included)`);
for (const r of q.routes ?? []) console.log(`- ${r.router}: ${r.status}${r.amountOut ? ` ${usdg(r.amountOut)} USDG` : ""}`);

const ref = Number(process.env.REFERENCE_USDG);
if (ref > 0) {
  const bps = ((usdg(q.best.amountOut) - ref) / ref) * 10_000;
  console.log(`Versus your reference ${ref} USDG: ${bps >= 0 ? "+" : ""}${bps.toFixed(1)} bps`);
}
