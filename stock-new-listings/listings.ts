// List the Stock Tokens on Robinhood Chain that joined the official list in the last N days (default 7), newest first.
// Free, no key, read-only. Run: npx tsx listings.ts        (optional DAYS=7)
const API = "https://trnch.fun/api/stock-tokens";
const days = Number(process.env.DAYS ?? 7);
if (!Number.isInteger(days) || days < 1 || days > 30) {
  console.error("DAYS must be an integer from 1 to 30.");
  process.exit(1);
}

type Token = { address: string; symbol: string; company: string; decimals: number; firstSeenAt?: string };

const res = await fetch(`${API}?newDays=${days}`);
const body: unknown = await res.json().catch(() => null);
const tokens = (body as { tokens?: Token[] } | null)?.tokens;
if (!res.ok || !Array.isArray(tokens)) {
  console.error("GET /api/stock-tokens", res.status);
  process.exit(1);
}

// The server already filtered on newDays; only sort, newest first.
const fresh = tokens
  .filter((t) => typeof t.firstSeenAt === "string" && Number.isFinite(Date.parse(t.firstSeenAt)))
  .map((t) => ({ ...t, listedAt: Date.parse(t.firstSeenAt as string) }))
  .sort((a, b) => b.listedAt - a.listedAt);

if (fresh.length === 0) {
  console.log(`No Stock Token listed in the last ${days} days.`);
  process.exit(0);
}
for (const t of fresh) console.log(`${t.symbol}\t${t.company}\t${t.address}\t${new Date(t.listedAt).toISOString()}`);
