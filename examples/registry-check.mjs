// Check a Robinhood Chain token against the trnch exclusion registry, on chain, before a buy.
// No API key, no package: one eth_call to TrnchExclusionRegistry. Nothing is signed or sent.
// Run: TOKEN=0x... node examples/registry-check.mjs
const RPC = process.env.RPC_URL ?? "https://rpc.mainnet.chain.robinhood.com";
const REGISTRY = "0x4eB7399C64780c1026bBEA809FA3f59FCEc6229D"; // TrnchExclusionRegistry, chain ID 4663
const token = process.env.TOKEN;
if (!/^0x[0-9a-fA-F]{40}$/.test(token ?? "")) {
  console.error("Set TOKEN to the address of the token to check.");
  process.exit(1);
}

// Public categories (categoryName(code) returns the same names on chain).
const CATEGORIES = ["NOT_FLAGGED", "SCAM_CONTRACT", "LINKED_TO_PAST_RUG", "HEAVY_SELL_TAX", "CANNOT_SELL", "COORDINATED_LAUNCH", "COPYCAT", "LIQUIDITY_PULLED", "DUMPED", "OTHER_RISK"];

// categoryOf(address) selector 0x7e9d5623, followed by the token address padded to 32 bytes.
const data = "0x7e9d5623" + token.slice(2).toLowerCase().padStart(64, "0");
const res = await fetch(RPC, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: REGISTRY, data }, "latest"] }),
});
const json = await res.json().catch(() => null);
if (!res.ok || !json || json.error) {
  console.error("eth_call failed", res.status, JSON.stringify(json?.error ?? json));
  process.exit(1);
}

const code = Number(BigInt(json.result));
if (code === 0) {
  // 0 means trnch has not flagged it on chain. Not a guarantee: the registry records tokens from Nov 27, 2026 onward.
  console.log(`${token}: not flagged by trnch`);
} else {
  // Recommended: warn and ask for a confirmation, do not hard-block, so holders can still sell.
  console.log(`${token}: flagged by trnch, category ${code} ${CATEGORIES[code] ?? "OTHER_RISK"}. Warn before buying.`);
}
console.log("Signals, never guarantees. https://trnch.fun/registry");
