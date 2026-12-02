// Guard for a trading bot on Elysium: check a token before the buy, then ask for the best route.
// Check and quote need no key. Only /build needs one. Nothing is signed or sent here.
// Run: TOKEN=0x... npx tsx snipe-guard.ts
const API = "https://trnch.fun/elysium/api/bot/v1";
const USDC = "0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65"; // 6 decimals
const token = process.env.TOKEN ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(token)) {
  console.error("Set TOKEN to the address of the token to buy.");
  process.exit(1);
}
const maxLossPct = Number(process.env.MAX_SELL_LOSS_PCT ?? 5); // your own limit

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, init);
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${path} ${res.status} ${JSON.stringify(json)}`);
  return json as T;
}
const post = (path: string, body: unknown, key?: string) =>
  call<any>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify(body),
  });

// 1. Check. Facts, not a verdict: the bot decides. Here: the sell test must have sold, with a loss under your limit.
const c = await call<any>(`/check?token=${token}`);
const sold = c.sellTest?.class === "sold" && (c.sellTest.sellLossPct ?? 100) <= maxLossPct;
if (!sold) {
  console.log(`SKIP ${token}: sellTest=${c.sellTest?.class} loss=${c.sellTest?.sellLossPct} (${c.summary})`);
  process.exit(0);
}
console.log(`OK ${token}: sold, loss ${c.sellTest.sellLossPct}%, liquidity ~$${c.liquidity?.usdEstimate}`);

// 2. Quote: best of five routers, fee included. amountIn in the smallest unit of USDC (5 USDC).
const body = {
  tokenIn: USDC,
  tokenOut: token,
  amountIn: process.env.AMOUNT_IN ?? "5000000",
  decimalsIn: 6,
  decimalsOut: Number(process.env.DECIMALS_OUT ?? 18),
  slippageBps: 100,
};
const quote = await post("/quote", body);
if (!quote.best) {
  console.log("No route for this token.");
  process.exit(0);
}
console.log(`Best router: ${quote.best.router}, amountOut: ${quote.best.amountOut}`);

// 3. Build: needs the key of the bot wallet (TRNCH_BOT_KEY). Returns the transaction to sign and send yourself.
const key = process.env.TRNCH_BOT_KEY;
if (!key) {
  console.log("Set TRNCH_BOT_KEY to also get the transaction to sign (see https://trnch.fun/elysium/bot).");
  process.exit(0);
}
const built = await post("/build", { ...body, router: quote.best.router }, key);
console.log(JSON.stringify({ approval: built.approval, tx: built.tx }, null, 2));
