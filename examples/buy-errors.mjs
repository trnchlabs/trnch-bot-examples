// Build a buy, read the error when it is refused, correct the call once and retry. Nothing is signed or sent.
// Run: TOKEN=0x... AMOUNT_USD=0.5 MAX_USD=10 node --env-file=.env examples/buy-errors.mjs
const API = process.env.TRNCH_API ?? "https://trnch.fun/api/bot/v1";
const key = process.env.TRNCH_BOT_KEY;
const token = process.env.TOKEN;
const maxUsd = Number(process.env.MAX_USD ?? 10); // the script never raises the amount above this
if (!key || !token) {
  console.error("Set TRNCH_BOT_KEY in .env and TOKEN (address of the token to buy).");
  process.exit(1);
}

async function buy(body) {
  const res = await fetch(API + "/buy", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, retryAfter: Number(res.headers.get("retry-after")) || 5, json: (await res.json().catch(() => null)) ?? {} };
}

/** The next call to try, or null when a retry cannot help. */
function correct(body, { status, json }) {
  // Busy, or a read that failed: the same call can work a few seconds later.
  if (status === 429 || status >= 500) return body;
  if (status !== 400) return null;
  const next = { ...body };
  for (const field of json.unknownFields ?? []) delete next[field];
  const amountRefused = json.fields?.includes("amountUsd") || /^minimum buy/i.test(json.error ?? "");
  if (amountRefused && json.example?.amountUsd) next.amountUsd = json.example.amountUsd;
  if (next.amountUsd > maxUsd) return null;
  return JSON.stringify(next) === JSON.stringify(body) ? null : next;
}

const first = { token, amountUsd: Number(process.env.AMOUNT_USD ?? 5) };
let answer = await buy(first);
if (answer.status >= 400) {
  console.log(`${answer.status} ${answer.json.error}`);
  if (answer.json.fix) console.log(`fix: ${answer.json.fix}`);
  const next = correct(first, answer);
  if (!next) process.exit(1);
  if (answer.status !== 400) await new Promise((r) => setTimeout(r, answer.retryAfter * 1000));
  console.log("retry:", JSON.stringify(next));
  answer = await buy(next);
}
console.log(answer.status, JSON.stringify(answer.json, null, 2));
if (answer.status >= 400) process.exitCode = 1;
