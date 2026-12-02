// Check a token before an agent buys it, then ask for the best route and the transaction to sign.
// Check and quote need no key. Only /build needs one. Nothing is signed or sent here.
// Run: TOKEN=0x... npx tsx guarded-buy.ts
const API = "https://trnch.fun/api/bot/v1";
const USDG = "0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168"; // 6 decimals
const token = process.env.TOKEN ?? "";
if (!/^0x[0-9a-fA-F]{40}$/.test(token)) {
  console.error("Set TOKEN to the address of the token to buy.");
  process.exit(1);
}

type Check = { status: string; category: string | null; rugged: boolean; dumped: boolean; copyOf: unknown; tokenUrl: string };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, init);
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${path} ${res.status} ${JSON.stringify(json)}`);
  return json as T;
}

// 1. Check. Same guard as the docs: refuse kept_out, rugged, dumped or any category.
//    "unknown" means not seen by Trnch, not a pass: only in_heat and seen go through.
const c = await call<Check>(`/check?token=${token}`);
const clean = ["in_heat", "seen"].includes(c.status) && !c.rugged && !c.dumped && c.category === null;
if (c.status === "kept_out" || !clean) {
  console.log(`REFUSED ${token}: status=${c.status} category=${c.category} rugged=${c.rugged} dumped=${c.dumped}`);
  process.exit(0);
}
console.log(`OK ${token}: status=${c.status} ${c.tokenUrl}`);

// 2. Quote: best of the routers, Trnch fee included. amountIn is in the smallest unit of USDG (5 USDG).
const quoteBody = {
  tokenIn: USDG,
  tokenOut: token,
  amountIn: process.env.AMOUNT_IN ?? "5000000",
  decimalsIn: 6,
  decimalsOut: Number(process.env.DECIMALS_OUT ?? 18),
  slippageBps: 100,
};
const post = (path: string, body: unknown, key?: string) =>
  call<any>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify(body),
  });
const quote = await post("/quote", quoteBody);
if (!quote.best) {
  console.log("No route for this token.");
  process.exit(0);
}
console.log(`Best router: ${quote.best.router}, amountOut: ${quote.best.amountOut}`);

// 3. Build: needs the key of the agent wallet (TRNCH_BOT_KEY). The answer holds `approval` (or null)
//    and `tx`. Sign and send them with the agent wallet; Trnch never holds funds or sees keys.
const key = process.env.TRNCH_BOT_KEY;
if (!key) {
  console.log("Set TRNCH_BOT_KEY to also get the transaction to sign (see https://trnch.fun/bot).");
  process.exit(0);
}
const built = await post("/build", { ...quoteBody, router: quote.best.router }, key);
console.log(JSON.stringify({ approval: built.approval, tx: built.tx }, null, 2));
