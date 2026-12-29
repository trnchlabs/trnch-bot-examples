// Check a list of Robinhood Chain tokens in one call and print, for each, the summary and the buy link when there is one.
// The buy link is there only when the token passed the buy screen of trnch during this call. No link is not a verdict:
// the screen may have refused the token, or may not have run. Read `summary`, and try again a minute later.
// No API key, no package, read-only: nothing is signed or sent.
// Run: node examples/check-list.mjs 0xTOKEN_A 0xTOKEN_B
const BASE = process.env.TRNCH_BASE_URL ?? "https://trnch.fun";
const tokens = process.argv.slice(2);
if (tokens.length < 1 || tokens.length > 20 || !tokens.every((t) => /^0x[0-9a-fA-F]{40}$/.test(t))) {
  console.error("Give 1 to 20 token addresses.");
  process.exit(1);
}

const res = await fetch(`${BASE}/api/bot/v1/check/batch`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ tokens }),
});
const body = await res.json().catch(() => null);
if (!res.ok || !body) {
  const wait = res.headers.get("retry-after");
  console.error("check failed", res.status, body?.error ?? "", wait ? `retry after ${wait} s` : "");
  process.exit(1);
}

for (const r of body.results) {
  // One token of the list can fail while the others answer.
  console.log(`${r.token}  ${r.error ?? r.summary}`);
  if (r.signUrl) console.log(`  buy link, for the user to review and sign: ${r.signUrl}`);
}
