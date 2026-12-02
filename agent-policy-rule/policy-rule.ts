// A buy rule for an agent firewall or spending policy: allow a buy only if trnch does not keep the token out.
// Free, no key. Nothing is signed or sent. /check allows a limited number of calls per minute: cache the answer.
// Use it as a module: import { allowBuy } from "./policy-rule.ts"
// Or run it:          TOKEN=0x... npx tsx policy-rule.ts
const API = "https://trnch.fun/api/bot/v1";

export type Decision = { allow: boolean; reason: string; tokenUrl?: string };

export async function allowBuy(token: string): Promise<Decision> {
  if (!/^0x[0-9a-fA-F]{40}$/.test(token)) return { allow: false, reason: "invalid address" };
  const res = await fetch(`${API}/check?token=${token}`);
  if (!res.ok) return { allow: false, reason: `check unavailable (${res.status}): fail closed` };
  const c: any = await res.json();
  const clean = ["in_heat", "seen"].includes(c.status) && !c.rugged && !c.dumped && c.category === null;
  if (c.status === "kept_out") return { allow: false, reason: `kept_out (${c.category ?? "no category"})`, tokenUrl: c.tokenUrl };
  if (!clean) return { allow: false, reason: `not clean: status=${c.status} category=${c.category}`, tokenUrl: c.tokenUrl };
  return { allow: true, reason: `status=${c.status}`, tokenUrl: c.tokenUrl };
}

if (process.argv[1]?.endsWith("policy-rule.ts")) {
  const token = process.env.TOKEN ?? "";
  console.log(JSON.stringify(await allowBuy(token), null, 2));
}
