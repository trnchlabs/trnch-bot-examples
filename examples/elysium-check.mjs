// The sell test of an Elysium token, pool by pool, from trnch: which pools were tested, and the one that decides the result.
// A token can sell well in one pool and lose more in another: the answer keeps the worst of the pools tested.
// No API key, no package, read-only. Facts read on chain, not a verdict: trnch runs no rug screen on Elysium.
// Run: TOKEN=0x... node examples/elysium-check.mjs
const BASE = process.env.TRNCH_BASE_URL ?? "https://trnch.fun";
const token = process.env.TOKEN;
if (!/^0x[0-9a-fA-F]{40}$/.test(token ?? "")) {
  console.error("Set TOKEN to the address of an Elysium token.");
  process.exit(1);
}

const res = await fetch(`${BASE}/elysium/api/bot/v1/check?token=${token}`);
const body = await res.json().catch(() => null);
if (!res.ok || !body) {
  // 429: wait for Retry-After seconds. Each check reads the chain on demand, so go through a list slowly.
  const wait = res.headers.get("retry-after");
  console.error("check failed", res.status, body?.error ?? "", wait ? `retry after ${wait} s` : "");
  process.exit(1);
}

const { sellTest, poolsTested, decidingPool, poolsTruncated, liquidity } = body;
console.log(`${body.token} on ${body.chain}`);
console.log(`sell test: ${sellTest?.result ?? "not run"}`);
for (const p of poolsTested ?? []) {
  const mark = p.id === decidingPool?.id ? "<- decides" : "";
  console.log(`  ${p.id.slice(0, 10)}  ${p.roles.join(", ").padEnd(16)}  ${p.result}  ${mark}`.trimEnd());
}
if (poolsTruncated) console.log("  the token has more pools than were tested");
if (liquidity?.usdEstimate != null) console.log(`liquidity: about $${Math.floor(liquidity.usdEstimate).toLocaleString("en-US")}`);
console.log(body.meaning);
if (body.cta) console.log(body.cta);

// Exit code for a script: 0 when the sale went through, 2 otherwise ("not checked" is not a pass).
if (sellTest?.class !== "sold" || !sellTest.complete) process.exitCode = 2;
